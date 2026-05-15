import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, employeesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/employees", async (req, res): Promise<void> => {
  let employees = await db.select().from(employeesTable).orderBy(employeesTable.name);
  if (req.query.status) employees = employees.filter((e) => e.status === String(req.query.status));
  if (req.query.role) employees = employees.filter((e) => e.role === String(req.query.role));
  res.json(employees.map(formatEmployee));
});

router.post("/employees", async (req, res): Promise<void> => {
  const { name, role, phone, email, skills, status, hourlyRate, pin, notes } = req.body;
  if (!name || !phone || !email) {
    res.status(400).json({ error: "name, phone, and email are required" });
    return;
  }
  const [emp] = await db
    .insert(employeesTable)
    .values({ name, role: role ?? "worker", phone, email, skills, status: status ?? "active", hourlyRate: hourlyRate ?? 25, pin: pin ?? "1234", notes })
    .returning();
  res.status(201).json(formatEmployee(emp));
});

router.get("/employees/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, id));
  if (!emp) { res.status(404).json({ error: "Employee not found" }); return; }
  res.json(formatEmployee(emp));
});

router.patch("/employees/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const updates: Record<string, unknown> = {};
  const fields = ["name", "role", "phone", "email", "skills", "status", "hourlyRate", "pin", "notes"] as const;
  for (const f of fields) { if (req.body[f] !== undefined) updates[f] = req.body[f]; }
  const [emp] = await db.update(employeesTable).set(updates).where(eq(employeesTable.id, id)).returning();
  if (!emp) { res.status(404).json({ error: "Employee not found" }); return; }
  res.json(formatEmployee(emp));
});

router.delete("/employees/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(employeesTable).where(eq(employeesTable.id, id));
  res.status(204).send();
});

function formatEmployee(e: typeof employeesTable.$inferSelect) {
  return {
    id: e.id,
    name: e.name,
    role: e.role,
    phone: e.phone,
    email: e.email,
    skills: e.skills ?? undefined,
    status: e.status,
    hourlyRate: e.hourlyRate,
    pin: e.pin,
    notes: e.notes ?? undefined,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  };
}

export default router;
