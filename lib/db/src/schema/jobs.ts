import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const jobsTable = pgTable("jobs", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").notNull(),
  appointmentId: integer("appointment_id"),
  quoteId: integer("quote_id"),
  serviceType: text("service_type").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  scheduledDate: text("scheduled_date").notNull(),
  assignedTo: text("assigned_to"),
  status: text("status").notNull().default("scheduled"),
  squareFootage: real("square_footage"),
  totalPrice: real("total_price"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertJobSchema = createInsertSchema(jobsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobsTable.$inferSelect;
