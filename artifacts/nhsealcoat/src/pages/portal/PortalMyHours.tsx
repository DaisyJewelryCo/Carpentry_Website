import { PortalGuard, PortalLayout } from "./PortalLayout";
import { useListTimeEntries, useGetWeeklySummary } from "@workspace/api-client-react";
import { Clock, TrendingUp, Coffee } from "lucide-react";

type TimeEntry = {
  id: number; employeeId: number; status: string; clockIn: string;
  clockOut?: string | null; totalHours?: number | null; breakMinutes: number; notes?: string | null;
};

type WeeklySummary = {
  employeeId: number; employeeName: string; weekStart: string;
  totalHours: number; regularHours: number; overtimeHours: number; entriesCount: number;
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
}

function getWeekStart() {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay());
  return d.toISOString().split("T")[0];
}

function MyHoursContent({ employeeId, employeeName, logout }: { employeeId: number; employeeName: string; logout: () => void }) {
  const { data: entries = [], isLoading } = useListTimeEntries(
    { employeeId },
    { query: { queryKey: ["listTimeEntries", String(employeeId)] } }
  );

  const { data: summary } = useGetWeeklySummary(
    { employeeId, weekStart: getWeekStart() },
    { query: { queryKey: ["weeklySummary", String(employeeId)] } }
  );

  const myEntries = (entries as TimeEntry[])
    .filter((e) => e.status === "completed")
    .slice()
    .reverse();

  const weeklySummary = summary as WeeklySummary | undefined;

  return (
    <PortalLayout employeeName={employeeName} logout={logout}>
      <div className="max-w-2xl mx-auto space-y-6">
        <section className="grid grid-cols-3 gap-4">
          {[
            { label: "This Week", value: weeklySummary ? `${weeklySummary.totalHours.toFixed(1)}h` : "—", icon: Clock, color: "text-primary" },
            { label: "Regular", value: weeklySummary ? `${weeklySummary.regularHours.toFixed(1)}h` : "—", icon: TrendingUp, color: "text-blue-600" },
            { label: "Overtime", value: weeklySummary ? `${weeklySummary.overtimeHours.toFixed(1)}h` : "—", icon: TrendingUp, color: weeklySummary?.overtimeHours ? "text-secondary" : "text-muted-foreground" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="border border-border rounded-sm p-4 text-center">
              <Icon size={18} className={`mx-auto mb-1 ${color}`} />
              <div className="text-xl font-black">{value}</div>
              <div className="text-xs text-muted-foreground font-semibold">{label}</div>
            </div>
          ))}
        </section>

        {weeklySummary && (
          <div className="border border-border rounded-sm p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Week of</div>
              <div className="font-black">{new Date(weeklySummary.weekStart + "T00:00:00").toLocaleDateString([], { month: "long", day: "numeric" })}</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Shifts</div>
              <div className="font-black">{weeklySummary.entriesCount}</div>
            </div>
            {weeklySummary.overtimeHours > 0 && (
              <div className="text-right">
                <div className="text-xs font-bold uppercase tracking-wide text-secondary">OT Bonus</div>
                <div className="font-black text-secondary">+{weeklySummary.overtimeHours.toFixed(1)}h</div>
              </div>
            )}
          </div>
        )}

        <section>
          <h2 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-3">Time Entry History</h2>
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="border-b border-border py-3">
                <div className="h-4 bg-muted rounded animate-pulse w-3/4 mb-1" />
                <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
              </div>
            ))
          ) : myEntries.length === 0 ? (
            <div className="text-center py-12 border border-border rounded-sm text-sm text-muted-foreground">
              No completed time entries yet.
            </div>
          ) : myEntries.map((entry) => (
            <div key={entry.id} className="border-b border-border py-3 flex items-center justify-between" data-testid={`row-my-entry-${entry.id}`}>
              <div>
                <div className="font-semibold text-sm">{formatDate(entry.clockIn)}</div>
                <div className="text-xs text-muted-foreground">
                  {formatTime(entry.clockIn)} — {entry.clockOut ? formatTime(entry.clockOut) : "—"}
                  {entry.breakMinutes > 0 && (
                    <span className="ml-2 inline-flex items-center gap-0.5 text-muted-foreground"><Coffee size={9} />{entry.breakMinutes}m break</span>
                  )}
                </div>
                {entry.notes && <div className="text-xs text-muted-foreground italic mt-0.5">{entry.notes}</div>}
              </div>
              <div className="text-right">
                <div className="font-black text-sm">{entry.totalHours != null ? `${entry.totalHours.toFixed(2)}h` : "—"}</div>
                <div className="text-[10px] text-green-600 font-bold uppercase">Completed</div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </PortalLayout>
  );
}

export default function PortalMyHours() {
  return (
    <PortalGuard>
      {(props) => <MyHoursContent {...props} />}
    </PortalGuard>
  );
}
