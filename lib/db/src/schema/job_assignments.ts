import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const jobAssignmentsTable = pgTable("job_assignments", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull(),
  employeeId: integer("employee_id").notNull(),
  role: text("role").notNull().default("crew_member"),
  notes: text("notes"),
  assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertJobAssignmentSchema = createInsertSchema(jobAssignmentsTable).omit({ id: true, assignedAt: true });
export type InsertJobAssignment = z.infer<typeof insertJobAssignmentSchema>;
export type JobAssignment = typeof jobAssignmentsTable.$inferSelect;
