import { PortalGuard, PortalLayout } from "./PortalLayout";
import { useListJobAssignments, useListJobs, useUpdateJob } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { MapPin, Calendar, ChevronRight } from "lucide-react";
import { useState } from "react";

type Assignment = { id: number; jobId: number; employeeId: number; role: string };
type Job = {
  id: number; serviceType: string; address: string; city: string;
  scheduledDate: string; status: string; leadName?: string | null;
  squareFootage?: number | null; totalPrice?: number | null; notes?: string | null;
};

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-blue-500/10 text-blue-700",
  in_progress: "bg-secondary/10 text-yellow-700",
  completed: "bg-green-500/10 text-green-700",
  invoiced: "bg-purple-500/10 text-purple-700",
};

function JobDetail({ job, role, onClose }: { job: Job; role: string; onClose: () => void }) {
  const qc = useQueryClient();
  const update = useUpdateJob();

  const advance = (status: string) => {
    update.mutate(
      { id: job.id, data: { status: status as "scheduled" | "in_progress" | "completed" } },
      { onSuccess: () => { qc.invalidateQueries({ queryKey: ["listJobs"] }); onClose(); } }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-md w-full max-w-md p-6 space-y-4 z-10">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-black uppercase tracking-tight text-sm">Job #{job.id}</h3>
            <p className="text-xs text-muted-foreground">{job.leadName ?? "Customer"}</p>
          </div>
          <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[job.status] ?? "bg-muted"}`}>
            {job.status.replace("_", " ")}
          </span>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar size={13} /><span>{job.scheduledDate}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin size={13} /><span>{job.address}, {job.city}</span>
          </div>
          <div className="text-muted-foreground capitalize">Service: {job.serviceType}</div>
          {job.squareFootage && <div className="text-muted-foreground">Area: {job.squareFootage.toLocaleString()} sq ft</div>}
          {job.totalPrice && <div className="font-semibold">Total: ${job.totalPrice.toFixed(0)}</div>}
          {job.notes && (
            <div className="bg-muted rounded-sm p-3 text-xs leading-relaxed">{job.notes}</div>
          )}
          <div className="text-xs text-muted-foreground">Your role: <span className="font-bold uppercase">{role.replace("_", " ")}</span></div>
        </div>
        {job.status === "scheduled" && (
          <button onClick={() => advance("in_progress")} disabled={update.isPending}
            className="w-full h-10 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm disabled:opacity-50">
            {update.isPending ? "Updating…" : "Start Job"}
          </button>
        )}
        {job.status === "in_progress" && (
          <button onClick={() => advance("completed")} disabled={update.isPending}
            className="w-full h-10 bg-green-600 text-white font-bold uppercase tracking-wide rounded-sm text-sm disabled:opacity-50">
            {update.isPending ? "Updating…" : "Mark Complete"}
          </button>
        )}
        <button onClick={onClose} className="w-full h-9 border border-border rounded-sm text-sm">Close</button>
      </div>
    </div>
  );
}

function MyJobsContent({ employeeId, employeeName, logout }: { employeeId: number; employeeName: string; logout: () => void }) {
  const [selected, setSelected] = useState<{ job: Job; role: string } | null>(null);

  const { data: assignments = [] } = useListJobAssignments(
    { employeeId },
    { query: { queryKey: ["listJobAssignments", String(employeeId)] } }
  );
  const { data: allJobs = [], isLoading } = useListJobs(
    {},
    { query: { queryKey: ["listJobs"] } }
  );

  const myAssignments = assignments as Assignment[];
  const jobs = allJobs as Job[];
  const myJobIds = new Set(myAssignments.map((a) => a.jobId));
  const myJobs = jobs
    .filter((j) => myJobIds.has(j.id))
    .sort((a, b) => (a.scheduledDate > b.scheduledDate ? 1 : -1));

  return (
    <PortalLayout employeeName={employeeName} logout={logout}>
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="text-xs text-muted-foreground font-semibold">{myJobs.length} jobs assigned to you</div>

        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="border border-border rounded-sm p-4 space-y-2">
              <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
              <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
            </div>
          ))
        ) : myJobs.length === 0 ? (
          <div className="text-center py-16 border border-border rounded-sm text-sm text-muted-foreground">
            No jobs assigned to you yet.
          </div>
        ) : myJobs.map((job) => {
          const assignment = myAssignments.find((a) => a.jobId === job.id);
          return (
            <button key={job.id} onClick={() => setSelected({ job, role: assignment?.role ?? "crew_member" })}
              className="w-full border border-border rounded-sm p-4 text-left hover:border-secondary transition-colors"
              data-testid={`card-my-job-${job.id}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-black text-sm">#{job.id} — {job.leadName ?? "Customer"}</div>
                  <div className="text-xs text-muted-foreground capitalize mt-0.5">{job.serviceType}</div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar size={10} />{job.scheduledDate}</span>
                    <span className="flex items-center gap-1"><MapPin size={10} />{job.city}</span>
                  </div>
                  {assignment && (
                    <div className="text-[10px] text-secondary font-bold uppercase tracking-wide mt-1">
                      {assignment.role.replace("_", " ")}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[job.status] ?? "bg-muted"}`}>
                    {job.status.replace("_", " ")}
                  </span>
                  <ChevronRight size={14} className="text-muted-foreground" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
      {selected && <JobDetail job={selected.job} role={selected.role} onClose={() => setSelected(null)} />}
    </PortalLayout>
  );
}

export default function PortalMyJobs() {
  return (
    <PortalGuard>
      {(props) => <MyJobsContent {...props} />}
    </PortalGuard>
  );
}
