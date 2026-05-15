import { useState } from "react";
import { DashboardLayout } from "./DashboardLayout";
import { useListTimeEntries, useListEmployees, useClockOut } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Clock, CheckCircle, Coffee } from "lucide-react";

type TimeEntry = {
  id: number; employeeId: number; employeeName: string; jobId?: number | null;
  clockIn: string; clockOut?: string | null; breakMinutes: number; status: string;
  totalHours?: number | null; notes?: string | null; createdAt: string;
};

function formatDuration(clockIn: string): string {
  const start = new Date(clockIn);
  const now = new Date();
  const mins = Math.floor((now.getTime() - start.getTime()) / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });
}

function ClockOutModal({ entry, onClose }: { entry: TimeEntry; onClose: () => void }) {
  const qc = useQueryClient();
  const clockOut = useClockOut();
  const [breakMinutes, setBreakMinutes] = useState(0);
  const [notes, setNotes] = useState("");

  const submit = () => {
    clockOut.mutate(
      { id: entry.id, data: { breakMinutes, notes } },
      { onSuccess: () => { qc.invalidateQueries({ queryKey: ["listTimeEntries"] }); onClose(); } }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-md w-full max-w-sm p-6 space-y-4 z-10">
        <h3 className="font-black uppercase tracking-tight text-sm">Clock Out — {entry.employeeName}</h3>
        <p className="text-xs text-muted-foreground">Clocked in at {formatTime(entry.clockIn)} · {formatDuration(entry.clockIn)} elapsed</p>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Break Time (minutes)</label>
          <input type="number" min={0} value={breakMinutes} onChange={(e) => setBreakMinutes(parseInt(e.target.value) || 0)}
            className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
            className="w-full px-3 py-2 rounded-sm border border-border bg-background text-sm resize-none" />
        </div>
        <div className="flex gap-3">
          <button onClick={submit} disabled={clockOut.isPending}
            className="flex-1 h-9 bg-primary text-primary-foreground font-bold uppercase tracking-wide rounded-sm text-sm disabled:opacity-50">
            {clockOut.isPending ? "Saving…" : "Confirm Clock Out"}
          </button>
          <button onClick={onClose} className="h-9 px-4 border border-border rounded-sm text-sm">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function TimeClock() {
  const [clockingOut, setClockinOut] = useState<TimeEntry | null>(null);
  const [filterEmp, setFilterEmp] = useState("");

  const { data: allEntries = [], isLoading } = useListTimeEntries(
    { employeeId: filterEmp ? parseInt(filterEmp) : undefined },
    { query: { queryKey: ["listTimeEntries", filterEmp], refetchInterval: 30000 } }
  );
  const { data: employees = [] } = useListEmployees({}, { query: { queryKey: ["listEmployees", ""] } });

  const entries = allEntries as TimeEntry[];
  const clockedIn = entries.filter((e) => e.status === "clocked_in");
  const completed = entries.filter((e) => e.status === "completed").slice(-20).reverse();

  const totalHoursToday = completed
    .filter((e) => e.clockIn.startsWith(new Date().toISOString().split("T")[0]))
    .reduce((acc, e) => acc + (e.totalHours ?? 0), 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Clocked In Now", value: clockedIn.length, icon: Clock, color: "text-green-600" },
            { label: "Hours Logged Today", value: `${totalHoursToday.toFixed(1)}h`, icon: CheckCircle, color: "text-blue-600" },
            { label: "Break Coverage", value: `${completed.filter((e) => e.breakMinutes > 0).length}`, icon: Coffee, color: "text-secondary" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="border border-border rounded-sm p-4 flex items-center gap-3">
              <Icon size={20} className={color} />
              <div>
                <div className="text-lg font-black">{value}</div>
                <div className="text-xs text-muted-foreground font-semibold">{label}</div>
              </div>
            </div>
          ))}
        </div>

        {clockedIn.length > 0 && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-3">Currently Clocked In</h2>
            <div className="grid md:grid-cols-2 gap-3">
              {clockedIn.map((entry) => (
                <div key={entry.id} className="border border-green-500/30 bg-green-500/5 rounded-sm p-4 flex items-center justify-between">
                  <div>
                    <div className="font-black text-sm">{entry.employeeName}</div>
                    <div className="text-xs text-muted-foreground">Since {formatTime(entry.clockIn)} · <span className="text-green-600 font-semibold">{formatDuration(entry.clockIn)}</span></div>
                    {entry.jobId && <div className="text-xs text-muted-foreground">Job #{entry.jobId}</div>}
                  </div>
                  <button onClick={() => setClockinOut(entry)}
                    className="h-8 px-3 bg-primary text-primary-foreground rounded-sm text-xs font-bold uppercase tracking-wide">
                    Clock Out
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-muted-foreground">Time Entry Log</h2>
            <select value={filterEmp} onChange={(e) => setFilterEmp(e.target.value)}
              className="h-8 px-3 rounded-sm border border-border bg-background text-xs">
              <option value="">All Employees</option>
              {(employees as Array<{ id: number; name: string }>).map((e) => (
                <option key={e.id} value={String(e.id)}>{e.name}</option>
              ))}
            </select>
          </div>
          <div className="border border-border rounded-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted border-b border-border">
                <tr>
                  {["Employee", "Date", "Clock In", "Clock Out", "Break", "Hours", "Status"].map((h) => (
                    <th key={h} className="text-left text-xs font-bold uppercase tracking-wide px-4 py-3 text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  [...Array(4)].map((_, i) => (
                    <tr key={i} className="border-b border-border">
                      <td colSpan={7} className="px-4 py-3"><div className="h-4 bg-muted rounded animate-pulse" /></td>
                    </tr>
                  ))
                ) : completed.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-sm text-muted-foreground">No completed entries</td></tr>
                ) : completed.map((e) => (
                  <tr key={e.id} className="border-b border-border" data-testid={`row-entry-${e.id}`}>
                    <td className="px-4 py-3 font-semibold">{e.employeeName}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(e.clockIn)}</td>
                    <td className="px-4 py-3 text-xs">{formatTime(e.clockIn)}</td>
                    <td className="px-4 py-3 text-xs">{e.clockOut ? formatTime(e.clockOut) : "—"}</td>
                    <td className="px-4 py-3 text-xs">{e.breakMinutes}m</td>
                    <td className="px-4 py-3 text-xs font-semibold">{e.totalHours != null ? `${e.totalHours.toFixed(2)}h` : "—"}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide bg-green-500/10 text-green-700">
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {clockingOut && <ClockOutModal entry={clockingOut} onClose={() => setClockinOut(null)} />}
    </DashboardLayout>
  );
}
