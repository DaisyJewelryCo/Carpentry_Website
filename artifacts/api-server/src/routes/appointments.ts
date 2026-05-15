import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, appointmentsTable, leadsTable } from "@workspace/db";
import {
  ListAppointmentsQueryParams,
  CreateAppointmentBody,
  GetAppointmentParams,
  GetAppointmentResponse,
  UpdateAppointmentParams,
  UpdateAppointmentBody,
  UpdateAppointmentResponse,
  ListAppointmentsResponse,
  GetAvailabilityQueryParams,
  GetAvailabilityResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Generate available time slots (8am–4pm, 2-hour blocks)
const TIME_SLOTS = ["08:00", "10:00", "12:00", "14:00", "16:00"];

router.get("/availability", async (req, res): Promise<void> => {
  const query = GetAvailabilityQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  // Get existing appointments
  const existing = await db.select().from(appointmentsTable);
  const bookedSlots = new Set(
    existing
      .filter((a) => a.status !== "cancelled")
      .map((a) => `${a.scheduledDate}:${a.scheduledTime}`)
  );

  // Generate slots for date range
  const slots: Array<{ date: string; time: string; available: boolean }> = [];
  const start = new Date(query.data.startDate);
  const end = new Date(query.data.endDate);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dayOfWeek = d.getDay();
    // Skip Sundays (0)
    if (dayOfWeek === 0) continue;

    const dateStr = d.toISOString().split("T")[0];
    for (const time of TIME_SLOTS) {
      const key = `${dateStr}:${time}`;
      slots.push({ date: dateStr, time, available: !bookedSlots.has(key) });
    }
  }

  res.json(GetAvailabilityResponse.parse(slots));
});

router.get("/appointments", async (req, res): Promise<void> => {
  const query = ListAppointmentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let appointments = await db
    .select()
    .from(appointmentsTable)
    .orderBy(appointmentsTable.scheduledDate);

  const leads = await db.select().from(leadsTable);
  const leadMap = Object.fromEntries(leads.map((l) => [l.id, l.name]));

  if (query.data.status) {
    appointments = appointments.filter((a) => a.status === query.data.status);
  }
  if (query.data.date) {
    appointments = appointments.filter((a) => a.scheduledDate === query.data.date);
  }

  res.json(
    ListAppointmentsResponse.parse(
      appointments.map((a) => formatAppointment(a, leadMap[a.leadId] ?? ""))
    )
  );
});

router.post("/appointments", async (req, res): Promise<void> => {
  const parsed = CreateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [appt] = await db
    .insert(appointmentsTable)
    .values({
      leadId: parsed.data.leadId,
      serviceType: parsed.data.serviceType,
      scheduledDate: parsed.data.scheduledDate,
      scheduledTime: parsed.data.scheduledTime,
      address: parsed.data.address,
      city: parsed.data.city,
      notes: parsed.data.notes,
    })
    .returning();

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, appt.leadId));
  res.status(201).json(GetAppointmentResponse.parse(formatAppointment(appt, lead?.name ?? "")));
});

router.get("/appointments/:id", async (req, res): Promise<void> => {
  const params = GetAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [appt] = await db
    .select()
    .from(appointmentsTable)
    .where(eq(appointmentsTable.id, params.data.id));

  if (!appt) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, appt.leadId));
  res.json(GetAppointmentResponse.parse(formatAppointment(appt, lead?.name ?? "")));
});

router.patch("/appointments/:id", async (req, res): Promise<void> => {
  const params = UpdateAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.serviceType !== undefined) updates.serviceType = parsed.data.serviceType;
  if (parsed.data.scheduledDate !== undefined) updates.scheduledDate = parsed.data.scheduledDate;
  if (parsed.data.scheduledTime !== undefined) updates.scheduledTime = parsed.data.scheduledTime;
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.notes !== undefined) updates.notes = parsed.data.notes;

  const [appt] = await db
    .update(appointmentsTable)
    .set(updates)
    .where(eq(appointmentsTable.id, params.data.id))
    .returning();

  if (!appt) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, appt.leadId));
  res.json(UpdateAppointmentResponse.parse(formatAppointment(appt, lead?.name ?? "")));
});

function formatAppointment(
  appt: typeof appointmentsTable.$inferSelect,
  leadName: string
) {
  return {
    id: appt.id,
    leadId: appt.leadId,
    leadName: leadName || undefined,
    serviceType: appt.serviceType,
    scheduledDate: appt.scheduledDate,
    scheduledTime: appt.scheduledTime,
    address: appt.address,
    city: appt.city,
    status: appt.status,
    notes: appt.notes ?? undefined,
    createdAt: appt.createdAt.toISOString(),
    updatedAt: appt.updatedAt.toISOString(),
  };
}

export default router;
