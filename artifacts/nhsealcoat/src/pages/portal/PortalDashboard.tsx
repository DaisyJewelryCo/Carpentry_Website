import { useState } from "react";
import { PortalGuard, PortalLayout } from "./PortalLayout";
import { useListJobAssignments, useListTimeEntries, useClockIn, useClockOut, useListJobs } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Clock, CheckCircle, MapPin, Briefcase, AlarmClock } from "lucide-react";

type TimeEntry = {
  id: number; employeeId: number; status: string; clockIn: string; clockOut?: string | null;
  totalHours?: number | null; breakMinutes: number;
};
type Assignment = { id: number; jobId: number; employeeId: number; role: string };
type Job = {
  id: number; serviceType: string; address: string; city: string;
  scheduledDate: string; status: string; leadName?: string | null;
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDuration(clockIn: string) {
  const mins = Math.floor((Date.now() - new Date(clockIn).getTime()) / 60000);
  const h = Math.floor(mins / 60), m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function DashboardContent({ employeeId, employeeName, logout }: { employeeId: number; employeeName: string; logout: () => void }) {
  const qc = useQueryClient();
  const [breakMinutes, setBreakMinutes] = useState(0);
  const [showClockOut, setShowClockOut] = useState(false);

  const { data: entries = [], isLoading: entriesLoading } = useListTimeEntries(
    { employeeId },
    { query: { queryKey: ["listTimeEntries", String(employeeId)], refetchInterval: 30000 } }
  );
  const { data: assignments = [] } = useListJobAssignments(
    { employeeId },
    { query: { queryKey: ["listJobAssignments", String(employeeId)] } }
  );
  const { data: allJobs = [] } = useListJobs(
    {},
    { query: { queryKey: ["listJobs"] } }
  );

  const clockIn = useClockIn();
  const clockOutMut = useClockOut();

  const myEntries = entries as TimeEntry[];
  const myAssignments = assignments as Assignment[];
  const jobs = allJobs as Job[];

  const activeEntry = myEntries.find((e) => e.status === "clocked_in");
  const today = new Date().toISOString().split("T")[0];
  const todayEntries = myEntries.filter((e) => e.clockIn.startsWith(today));
  const todayHours = todayEntries.filter((e) => e.status === "completed")
    .reduce((acc, e) => acc + (e.totalHours ?? 0), 0);

  const myJobIds = new Set(myAssignments.map((a) => a.jobId));
  const todayJobs = jobs.filter((j) => myJobIds.has(j.id) && j.scheduledDate === today);
  const upcomingJobs = jobs.filter((j) => myJobIds.has(j.id) && j.scheduledDate > today).slice(0, 3);

  const handleClockIn = () => {
    clockIn.mutate(
      { data: { employeeId } },
      { onSuccess: () => qc.invalidateQueries({ queryKey: ["listTimeEntries", String(employeeId)] }) }
    );
  };

  const handleClockOut = () => {
    if (!activeEntry) return;
    clockOutMut.mutate(
      { id: activeEntry.id, data: { breakMinutes } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: ["listTimeEntries", String(employeeId)] });
          setShowClockOut(false);
          setBreakMinutes(0);
        }
      }
    );
  };

  return (
    <PortalLayout employeeName={employeeName} logout={logout}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-primary text-primary-foreground rounded-md p-5">
          <div className="text-xs font-bold uppercase tracking-wide text-primary-foreground/60 mb-1">Good {new Date().getHours() < 12 ? "morning" : "afternoon"}</div>
          <div className="text-2xl font-black mb-4">{employeeName}</div>
          <div className="flex items-center gap-4 text-sm">
            <div>
              <div className="text-primary-foreground/60 text-xs uppercase font-bold">Today's Hours</div>
              <div className="text-xl font-black text-secondary">{todayHours.toFixed(1)}h</div>
            </div>
            {activeEntry && (
              <div>
                <div className="text-primary-foreground/60 text-xs uppercase font-bold">Active Since</div>
                <div className="text-xl font-black text-green-400">{formatDuration(activeEntry.clockIn)}</div>
              </div>
            )}
          </div>
        </div>

        <div className="border border-border rounded-md p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide">
            <AlarmClock size={14} />Time Clock
          </div>
          {activeEntry ? (
            showClockOut ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Clocked in at {formatTime(activeEntry.clockIn)} · <span className="text-green-600 font-semibold">{formatDuration(activeEntry.clockIn)}</span></p>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Break taken (minutes)</label>
                  <input type="number" min={0} value={breakMinutes} onChange={(e) => setBreakMinutes(parseInt(e.target.value) || 0)}
                    className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" />
                </div>
                <div className="flex gap-3">
                  <button onClick={handleClockOut} disabled={clockOutMut.isPending}
                    className="flex-1 h-10 bg-primary text-primary-foreground font-bold uppercase tracking-wide rounded-sm text-sm disabled:opacity-50">
                    {clockOutMut.isPending ? "Saving…" : "Confirm Clock Out"}
                  </button>
                  <button onClick={() => setShowClockOut(false)} className="h-10 px-4 border border-border rounded-sm text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-green-500/10 rounded-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <div>
                    <div className="text-sm font-semibold text-green-700">Clocked In</div>
                    <div className="text-xs text-muted-foreground">Since {formatTime(activeEntry.clockIn)} · {formatDuration(activeEntry.clockIn)}</div>
                  </div>
                </div>
                <button onClick={() => setShowClockOut(true)}
                  className="w-full h-11 border-2 border-primary text-primary font-bold uppercase tracking-wide rounded-sm text-sm hover:bg-primary hover:text-primary-foreground transition-colors"
                  data-testid="button-clock-out">
                  Clock Out
                </button>
              </div>
            )
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">You are not clocked in.</p>
              <button onClick={handleClockIn} disabled={clockIn.isPending}
                className="w-full h-11 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm hover:bg-secondary/90 transition-colors disabled:opacity-50"
                data-testid="button-clock-in">
                {clockIn.isPending ? "Clocking In…" : "Clock In"}
              </button>
            </div>
          )}
        </div>

        {todayJobs.length > 0 && (
          <div className="border border-border rounded-md p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide">
              <Briefcase size={14} />Today's Jobs
            </div>
            {todayJobs.map((job) => (
              <div key={job.id} className="border border-border rounded-sm p-3 space-y-1">
                <div className="font-black text-sm">#{job.id} — {job.leadName ?? "Customer"}</div>
                <div className="text-xs text-muted-foreground capitalize">{job.serviceType}</div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin size={10} />{job.address}, {job.city}
                </div>
                <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${job.status === "completed" ? "bg-green-500/10 text-green-700" : "bg-blue-500/10 text-blue-700"}`}>
                  {job.status.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}

        {upcomingJobs.length > 0 && (
          <div className="border border-border rounded-md p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide">
              <Clock size={14} />Upcoming Jobs
            </div>
            {upcomingJobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <div className="font-semibold text-sm">#{job.id} — {job.leadName ?? "Customer"}</div>
                  <div className="text-xs text-muted-foreground">{job.scheduledDate} · {job.city}</div>
                </div>
                <span className="text-xs text-muted-foreground capitalize">{job.serviceType}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

export default function PortalDashboard() {
  return (
    <PortalGuard>
      {(props) => <DashboardContent {...props} />}
    </PortalGuard>
  );
}
