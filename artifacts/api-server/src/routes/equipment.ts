import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, equipmentTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/equipment", async (req, res): Promise<void> => {
  let items = await db.select().from(equipmentTable).orderBy(equipmentTable.name);
  if (req.query.status) items = items.filter((e) => e.status === String(req.query.status));
  res.json(items.map(formatEquipment));
});

router.post("/equipment", async (req, res): Promise<void> => {
  const { name, category, status, serialNumber, notes } = req.body;
  if (!name || !category) { res.status(400).json({ error: "name and category are required" }); return; }
  const [item] = await db.insert(equipmentTable)
    .values({ name, category, status: status ?? "available", serialNumber, notes })
    .returning();
  res.status(201).json(formatEquipment(item));
});

router.patch("/equipment/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const updates: Record<string, unknown> = {};
  const fields = ["name", "category", "status", "serialNumber", "assignedJobId", "notes"] as const;
  for (const f of fields) { if (req.body[f] !== undefined) updates[f] = req.body[f]; }
  const [item] = await db.update(equipmentTable).set(updates).where(eq(equipmentTable.id, id)).returning();
  if (!item) { res.status(404).json({ error: "Equipment not found" }); return; }
  res.json(formatEquipment(item));
});

function formatEquipment(e: typeof equipmentTable.$inferSelect) {
  return {
    id: e.id,
    name: e.name,
    category: e.category,
    status: e.status,
    serialNumber: e.serialNumber ?? undefined,
    assignedJobId: e.assignedJobId ?? undefined,
    notes: e.notes ?? undefined,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  };
}

export default router;
