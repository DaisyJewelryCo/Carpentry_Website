import { Router, type IRouter } from "express";
import { db, leadsTable, quotesTable, appointmentsTable, jobsTable, messagesTable } from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  GetRecentActivityResponse,
  GetRevenueByServiceResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const leads = await db.select().from(leadsTable);
  const quotes = await db.select().from(quotesTable);
  const appointments = await db.select().from(appointmentsTable);
  const jobs = await db.select().from(jobsTable);

  const totalLeads = leads.length;
  const newLeadsThisWeek = leads.filter(
    (l) => new Date(l.createdAt) >= weekAgo
  ).length;
  const pendingQuotes = quotes.filter(
    (q) => q.status === "draft" || q.status === "sent"
  ).length;

  const today = now.toISOString().split("T")[0];
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
  const upcomingAppointments = appointments.filter(
    (a) =>
      a.status !== "cancelled" &&
      a.scheduledDate >= today &&
      a.scheduledDate <= nextWeek
  ).length;

  const activeJobs = jobs.filter(
    (j) => j.status === "scheduled" || j.status === "in_progress"
  ).length;

  const completedThisMonth = jobs.filter(
    (j) =>
      j.status === "completed" && new Date(j.createdAt) >= monthStart
  );
  const completedJobsThisMonth = completedThisMonth.length;
  const totalRevenueThisMonth = completedThisMonth.reduce(
    (sum, j) => sum + (j.totalPrice ?? 0),
    0
  );

  const bookedLeads = leads.filter(
    (l) => l.status === "booked" || l.status === "closed"
  ).length;
  const conversionRate =
    totalLeads > 0 ? Math.round((bookedLeads / totalLeads) * 100) : 0;

  res.json(
    GetDashboardSummaryResponse.parse({
      totalLeads,
      newLeadsThisWeek,
      pendingQuotes,
      upcomingAppointments,
      activeJobs,
      completedJobsThisMonth,
      totalRevenueThisMonth,
      conversionRate,
    })
  );
});

router.get("/dashboard/recent-activity", async (_req, res): Promise<void> => {
  const leads = await db.select().from(leadsTable);
  const quotes = await db.select().from(quotesTable);
  const appointments = await db.select().from(appointmentsTable);
  const jobs = await db.select().from(jobsTable);
  const messages = await db.select().from(messagesTable);

  const activities = [
    ...leads.slice(-5).map((l) => ({
      id: l.id * 100 + 1,
      type: "lead" as const,
      description: `New lead from ${l.city}`,
      relatedName: l.name,
      createdAt: l.createdAt.toISOString(),
    })),
    ...quotes.slice(-3).map((q) => ({
      id: q.id * 100 + 2,
      type: "quote" as const,
      description: `Quote ${q.status} — $${q.totalPrice?.toFixed(0)}`,
      relatedName: `Quote #${q.id}`,
      createdAt: q.createdAt.toISOString(),
    })),
    ...appointments.slice(-3).map((a) => ({
      id: a.id * 100 + 3,
      type: "appointment" as const,
      description: `Appointment scheduled for ${a.scheduledDate}`,
      relatedName: a.city,
      createdAt: a.createdAt.toISOString(),
    })),
    ...jobs.slice(-3).map((j) => ({
      id: j.id * 100 + 4,
      type: "job" as const,
      description: `Job ${j.status} — ${j.serviceType}`,
      relatedName: j.city,
      createdAt: j.createdAt.toISOString(),
    })),
    ...messages.slice(-3).map((m) => ({
      id: m.id * 100 + 5,
      type: "message" as const,
      description: `Message from ${m.senderName}`,
      relatedName: m.senderName,
      createdAt: m.createdAt.toISOString(),
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 15);

  res.json(GetRecentActivityResponse.parse(activities));
});

router.get("/dashboard/revenue-by-service", async (_req, res): Promise<void> => {
  const jobs = await db.select().from(jobsTable);
  const completed = jobs.filter((j) => j.status === "completed" || j.status === "invoiced");

  const byService: Record<string, { revenue: number; count: number }> = {};
  for (const job of completed) {
    const key = job.serviceType;
    if (!byService[key]) byService[key] = { revenue: 0, count: 0 };
    byService[key].revenue += job.totalPrice ?? 0;
    byService[key].count += 1;
  }

  const result = Object.entries(byService).map(([serviceType, { revenue, count }]) => ({
    serviceType,
    revenue: Math.round(revenue),
    jobCount: count,
  }));

  res.json(GetRevenueByServiceResponse.parse(result));
});

export default router;
