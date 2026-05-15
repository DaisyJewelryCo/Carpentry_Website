import { DashboardLayout } from "./DashboardLayout";
import { useGetDashboardSummary, useGetRecentActivity, useGetRevenueByService } from "@workspace/api-client-react";
import { getGetDashboardSummaryQueryKey, getGetRecentActivityQueryKey, getGetRevenueByServiceQueryKey } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Users, FileText, Calendar, Briefcase, DollarSign, TrendingUp, Activity, ArrowUpRight } from "lucide-react";

function StatCard({ label, value, icon: Icon, sub }: { label: string; value: string | number; icon: React.ElementType; sub?: string }) {
  return (
    <div className="border border-border rounded-sm p-5 bg-card" data-testid={`stat-${label.toLowerCase().replace(/ /g, "-")}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">{label}</span>
        <div className="w-8 h-8 bg-secondary/10 rounded-sm flex items-center justify-center">
          <Icon size={14} className="text-secondary" />
        </div>
      </div>
      <div className="text-2xl font-black">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1 font-semibold">{sub}</div>}
    </div>
  );
}

export default function Overview() {
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() }
  });
  const { data: activity } = useGetRecentActivity({
    query: { queryKey: getGetRecentActivityQueryKey() }
  });
  const { data: revenue } = useGetRevenueByService({
    query: { queryKey: getGetRevenueByServiceQueryKey() }
  });

  const typeColors: Record<string, string> = {
    lead: "bg-blue-500/10 text-blue-600",
    quote: "bg-secondary/10 text-secondary",
    appointment: "bg-purple-500/10 text-purple-600",
    job: "bg-green-500/10 text-green-600",
    message: "bg-orange-500/10 text-orange-600",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Stats */}
        {summaryLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <div key={i} className="h-24 rounded-sm bg-muted animate-pulse" />)}
          </div>
        ) : summary ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Leads" value={summary.totalLeads} icon={Users} sub={`+${summary.newLeadsThisWeek} this week`} />
            <StatCard label="Pending Quotes" value={summary.pendingQuotes} icon={FileText} />
            <StatCard label="Upcoming Appts" value={summary.upcomingAppointments} icon={Calendar} sub="Next 7 days" />
            <StatCard label="Active Jobs" value={summary.activeJobs} icon={Briefcase} />
            <StatCard label="Revenue (Month)" value={`$${summary.totalRevenueThisMonth.toLocaleString()}`} icon={DollarSign} sub={`${summary.completedJobsThisMonth} jobs completed`} />
            <StatCard label="Conversion Rate" value={`${summary.conversionRate}%`} icon={TrendingUp} sub="Leads to bookings" />
            <StatCard label="New Leads (Wk)" value={summary.newLeadsThisWeek} icon={ArrowUpRight} />
            <StatCard label="Completed Jobs" value={summary.completedJobsThisMonth} icon={Activity} sub="This month" />
          </div>
        ) : null}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <div className="border border-border rounded-sm p-5 bg-card">
            <h3 className="font-black uppercase tracking-tight text-sm mb-4">Revenue by Service</h3>
            {revenue && revenue.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={revenue} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="serviceType" tick={{ fontSize: 11, fontWeight: 700 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v) => `$${v}`} />
                  <Bar dataKey="revenue" fill="hsl(var(--secondary))" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">No revenue data yet</div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="border border-border rounded-sm p-5 bg-card">
            <h3 className="font-black uppercase tracking-tight text-sm mb-4">Recent Activity</h3>
            <div className="space-y-3 max-h-52 overflow-y-auto">
              {activity && activity.length > 0 ? activity.map((item, i) => (
                <div key={i} className="flex items-start gap-3" data-testid={`activity-item-${i}`}>
                  <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide flex-shrink-0 mt-0.5 ${typeColors[item.type] ?? "bg-muted text-muted-foreground"}`}>
                    {item.type}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{item.relatedName}</div>
                    <div className="text-xs text-muted-foreground">{item.description}</div>
                  </div>
                  <div className="text-[10px] text-muted-foreground flex-shrink-0 ml-auto">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                </div>
              )) : (
                <div className="text-sm text-muted-foreground text-center py-8">No activity yet</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
