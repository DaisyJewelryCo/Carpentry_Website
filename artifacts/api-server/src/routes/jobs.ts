import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, jobsTable, leadsTable } from "@workspace/db";
import {
  ListJobsQueryParams,
  CreateJobBody,
  GetJobParams,
  GetJobResponse,
  UpdateJobParams,
  UpdateJobBody,
  UpdateJobResponse,
  ListJobsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/jobs", async (req, res): Promise<void> => {
  const query = ListJobsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let jobs = await db.select().from(jobsTable).orderBy(jobsTable.scheduledDate);
  const leads = await db.select().from(leadsTable);
  const leadMap = Object.fromEntries(leads.map((l) => [l.id, l.name]));

  if (query.data.status) {
    jobs = jobs.filter((j) => j.status === query.data.status);
  }
  if (query.data.assignedTo) {
    jobs = jobs.filter((j) => j.assignedTo === String(query.data.assignedTo));
  }

  res.json(
    ListJobsResponse.parse(
      jobs.map((j) => formatJob(j, leadMap[j.leadId] ?? ""))
    )
  );
});

router.post("/jobs", async (req, res): Promise<void> => {
  const parsed = CreateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [job] = await db
    .insert(jobsTable)
    .values({
      leadId: parsed.data.leadId,
      appointmentId: parsed.data.appointmentId,
      quoteId: parsed.data.quoteId,
      serviceType: parsed.data.serviceType,
      address: parsed.data.address,
      city: parsed.data.city,
      scheduledDate: parsed.data.scheduledDate,
      assignedTo: parsed.data.assignedTo,
      squareFootage: parsed.data.squareFootage,
      totalPrice: parsed.data.totalPrice,
      notes: parsed.data.notes,
    })
    .returning();

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, job.leadId));
  res.status(201).json(GetJobResponse.parse(formatJob(job, lead?.name ?? "")));
});

router.get("/jobs/:id", async (req, res): Promise<void> => {
  const params = GetJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [job] = await db
    .select()
    .from(jobsTable)
    .where(eq(jobsTable.id, params.data.id));

  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, job.leadId));
  res.json(GetJobResponse.parse(formatJob(job, lead?.name ?? "")));
});

router.patch("/jobs/:id", async (req, res): Promise<void> => {
  const params = UpdateJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.serviceType !== undefined) updates.serviceType = parsed.data.serviceType;
  if (parsed.data.scheduledDate !== undefined) updates.scheduledDate = parsed.data.scheduledDate;
  if (parsed.data.assignedTo !== undefined) updates.assignedTo = parsed.data.assignedTo;
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.squareFootage !== undefined) updates.squareFootage = parsed.data.squareFootage;
  if (parsed.data.totalPrice !== undefined) updates.totalPrice = parsed.data.totalPrice;
  if (parsed.data.notes !== undefined) updates.notes = parsed.data.notes;

  const [job] = await db
    .update(jobsTable)
    .set(updates)
    .where(eq(jobsTable.id, params.data.id))
    .returning();

  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, job.leadId));
  res.json(UpdateJobResponse.parse(formatJob(job, lead?.name ?? "")));
});

function formatJob(job: typeof jobsTable.$inferSelect, leadName: string) {
  return {
    id: job.id,
    leadId: job.leadId,
    leadName: leadName || undefined,
    appointmentId: job.appointmentId ?? undefined,
    quoteId: job.quoteId ?? undefined,
    serviceType: job.serviceType,
    address: job.address,
    city: job.city,
    scheduledDate: job.scheduledDate,
    assignedTo: job.assignedTo ?? undefined,
    status: job.status,
    squareFootage: job.squareFootage ?? undefined,
    totalPrice: job.totalPrice ?? undefined,
    notes: job.notes ?? undefined,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
  };
}

export default router;
