import { Router, type IRouter } from "express";
import { eq, and, gte, lte } from "drizzle-orm";
import { db, timeEntriesTable, employeesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/time-entries", async (req, res): Promise<void> => {
  const employeeId = req.query.employeeId ? parseInt(String(req.query.employeeId), 10) : undefined;
  const status = req.query.status ? String(req.query.status) : undefined;
  const weekStart = req.query.weekStart ? String(req.query.weekStart) : undefined;

  let entries = await db.select().from(timeEntriesTable).orderBy(timeEntriesTable.clockIn);
  const employees = await db.select().from(employeesTable);
  const empMap = Object.fromEntries(employees.map((e) => [e.id, e.name]));

  if (employeeId) entries = entries.filter((e) => e.employeeId === employeeId);
  if (status) entries = entries.filter((e) => e.status === status);
  if (weekStart) {
    const start = new Date(weekStart);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    entries = entries.filter((e) => e.clockIn >= start && e.clockIn < end);
  }

  res.json(entries.map((e) => formatEntry(e, empMap[e.employeeId] ?? "")));
});

router.post("/time-entries/clock-in", async (req, res): Promise<void> => {
  const { employeeId, jobId, notes } = req.body;
  if (!employeeId) { res.status(400).json({ error: "employeeId is required" }); return; }

  const existing = await db.select().from(timeEntriesTable)
    .where(and(eq(timeEntriesTable.employeeId, employeeId), eq(timeEntriesTable.status, "clocked_in")));
  if (existing.length > 0) { res.status(409).json({ error: "Employee is already clocked in" }); return; }

  const [entry] = await db.insert(timeEntriesTable)
    .values({ employeeId, jobId, status: "clocked_in", notes })
    .returning();

  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, employeeId));
  res.status(201).json(formatEntry(entry, emp?.name ?? ""));
});

router.post("/time-entries/:id/clock-out", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { breakMinutes = 0, notes } = req.body;
  const clockOut = new Date();

  const [entry] = await db.update(timeEntriesTable)
    .set({ clockOut, breakMinutes, status: "completed", notes })
    .where(eq(timeEntriesTable.id, id))
    .returning();

  if (!entry) { res.status(404).json({ error: "Time entry not found" }); return; }

  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, entry.employeeId));
  res.json(formatEntry(entry, emp?.name ?? ""));
});

router.get("/time-entries/summary", async (req, res): Promise<void> => {
  const employeeId = req.query.employeeId ? parseInt(String(req.query.employeeId), 10) : undefined;
  if (!employeeId) { res.status(400).json({ error: "employeeId is required" }); return; }

  const weekStart = req.query.weekStart ? new Date(String(req.query.weekStart)) : (() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    d.setHours(0, 0, 0, 0);
    return d;
  })();
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const entries = await db.select().from(timeEntriesTable)
    .where(and(eq(timeEntriesTable.employeeId, employeeId), eq(timeEntriesTable.status, "completed")));

  const weekEntries = entries.filter((e) => e.clockIn >= weekStart && e.clockIn < weekEnd);
  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, employeeId));

  const totalMinutes = weekEntries.reduce((acc, e) => {
    if (!e.clockOut) return acc;
    const mins = (e.clockOut.getTime() - e.clockIn.getTime()) / 60000 - (e.breakMinutes ?? 0);
    return acc + mins;
  }, 0);

  const totalHours = Math.round((totalMinutes / 60) * 100) / 100;
  const regularHours = Math.min(totalHours, 40);
  const overtimeHours = Math.max(0, totalHours - 40);

  res.json({
    employeeId,
    employeeName: emp?.name ?? "",
    weekStart: weekStart.toISOString().split("T")[0],
    totalHours,
    regularHours: Math.round(regularHours * 100) / 100,
    overtimeHours: Math.round(overtimeHours * 100) / 100,
    entriesCount: weekEntries.length,
  });
});

function formatEntry(e: typeof timeEntriesTable.$inferSelect, employeeName: string) {
  const totalHours = e.clockOut
    ? Math.round(((e.clockOut.getTime() - e.clockIn.getTime()) / 3600000 - (e.breakMinutes ?? 0) / 60) * 100) / 100
    : undefined;
  return {
    id: e.id,
    employeeId: e.employeeId,
    employeeName,
    jobId: e.jobId ?? undefined,
    clockIn: e.clockIn.toISOString(),
    clockOut: e.clockOut?.toISOString() ?? undefined,
    breakMinutes: e.breakMinutes,
    status: e.status,
    totalHours,
    notes: e.notes ?? undefined,
    createdAt: e.createdAt.toISOString(),
  };
}

export default router;
