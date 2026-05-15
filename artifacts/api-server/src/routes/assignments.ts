import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, jobAssignmentsTable, employeesTable, jobsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/job-assignments", async (req, res): Promise<void> => {
  const jobId = req.query.jobId ? parseInt(String(req.query.jobId), 10) : undefined;
  const employeeId = req.query.employeeId ? parseInt(String(req.query.employeeId), 10) : undefined;

  let assignments = await db.select().from(jobAssignmentsTable).orderBy(jobAssignmentsTable.assignedAt);
  const employees = await db.select().from(employeesTable);
  const empMap = Object.fromEntries(employees.map((e) => [e.id, e.name]));

  if (jobId) assignments = assignments.filter((a) => a.jobId === jobId);
  if (employeeId) assignments = assignments.filter((a) => a.employeeId === employeeId);

  res.json(assignments.map((a) => formatAssignment(a, empMap[a.employeeId] ?? "")));
});

router.post("/job-assignments", async (req, res): Promise<void> => {
  const { jobId, employeeId, role, notes } = req.body;
  if (!jobId || !employeeId) { res.status(400).json({ error: "jobId and employeeId are required" }); return; }

  const [assignment] = await db.insert(jobAssignmentsTable)
    .values({ jobId, employeeId, role: role ?? "crew_member", notes })
    .returning();

  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, employeeId));
  res.status(201).json(formatAssignment(assignment, emp?.name ?? ""));
});

router.delete("/job-assignments/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(jobAssignmentsTable).where(eq(jobAssignmentsTable.id, id));
  res.status(204).send();
});

function formatAssignment(a: typeof jobAssignmentsTable.$inferSelect, employeeName: string) {
  return {
    id: a.id,
    jobId: a.jobId,
    employeeId: a.employeeId,
    employeeName,
    role: a.role,
    notes: a.notes ?? undefined,
    assignedAt: a.assignedAt.toISOString(),
  };
}

export default router;
