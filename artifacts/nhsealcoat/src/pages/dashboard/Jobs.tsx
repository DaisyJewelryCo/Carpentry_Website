import { useState } from "react";
import { DashboardLayout } from "./DashboardLayout";
import { useListJobs, useUpdateJob } from "@workspace/api-client-react";
import { getListJobsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { X, ChevronDown } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-blue-500/10 text-blue-700",
  in_progress: "bg-secondary/10 text-yellow-700",
  completed: "bg-green-500/10 text-green-700",
  invoiced: "bg-purple-500/10 text-purple-700",
  cancelled: "bg-red-500/10 text-red-700",
};

const STATUSES = ["scheduled", "in_progress", "completed", "invoiced", "cancelled"];

type Job = {
  id: number; leadId: number; leadName?: string | null; appointmentId?: number | null;
  quoteId?: number | null; serviceType: string; address: string; city: string;
  scheduledDate: string; assignedTo?: string | null; status: string;
  squareFootage?: number | null; totalPrice?: number | null; notes?: string | null;
  createdAt: string; updatedAt: string;
};

function JobDrawer({ job, onClose }: { job: Job; onClose: () => void }) {
  const update = useUpdateJob();
  const qc = useQueryClient();
  const [status, setStatus] = useState(job.status);
  const [assignedTo, setAssignedTo] = useState(job.assignedTo ?? "");
  const [notes, setNotes] = useState(job.notes ?? "");

  const save = () => {
    update.mutate(
      { id: job.id, data: { status: status as "scheduled" | "in_progress" | "completed" | "invoiced" | "cancelled", assignedTo, notes } },
      { onSuccess: () => { qc.invalidateQueries({ queryKey: getListJobsQueryKey() }); onClose(); } }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-md w-full max-w-md p-6 space-y-4 z-10">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-black uppercase tracking-tight text-sm">Job #{job.id}</h3>
            <p className="text-xs text-muted-foreground">{job.leadName ?? `Lead #${job.leadId}`} · {job.serviceType}</p>
          </div>
          <button onClick={onClose}><X size={16} /></button>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Date</span><br />{job.scheduledDate}</div>
          <div><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">City</span><br />{job.city}</div>
          <div className="col-span-2"><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Address</span><br />{job.address}</div>
          {job.squareFootage && <div><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Sq Ft</span><br />{job.squareFootage.toLocaleString()}</div>}
          {job.totalPrice && <div><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Price</span><br />${job.totalPrice.toFixed(0)}</div>}
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Assigned To</label>
          <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" data-testid="select-job-assigned">
            <option value="">Unassigned</option>
            {["Mike Gagnon", "Dave Pelletier", "Tyler Roy", "Chris Boucher"].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" data-testid="select-job-status">
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-sm border border-border bg-background text-sm resize-none" data-testid="textarea-job-notes" />
        </div>
        <div className="flex gap-3">
          <button onClick={save} disabled={update.isPending} className="flex-1 h-9 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm" data-testid="button-save-job">Save</button>
          <button onClick={onClose} className="h-9 px-4 border border-border rounded-sm text-sm">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function Jobs() {
  const [filterStatus, setFilterStatus] = useState("");
  const [selected, setSelected] = useState<Job | null>(null);

  const { data: jobs = [], isLoading } = useListJobs(
    { status: filterStatus || undefined },
    { query: { queryKey: getListJobsQueryKey({ status: filterStatus || undefined }) } }
  );

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="h-9 px-3 rounded-sm border border-border bg-background text-sm" data-testid="select-filter-job-status">
            <option value="">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}</option>)}
          </select>
          <span className="text-xs text-muted-foreground font-semibold">{jobs.length} jobs</span>
        </div>

        <div className="border border-border rounded-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted border-b border-border">
              <tr>
                {["#", "Customer", "Service", "Date", "City", "Assigned", "Status", ""].map((h) => (
                  <th key={h} className="text-left text-xs font-bold uppercase tracking-wide px-4 py-3 text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(4)].map((_, i) => <tr key={i} className="border-b border-border"><td colSpan={8} className="px-4 py-3"><div className="h-4 bg-muted rounded animate-pulse" /></td></tr>)
              ) : jobs.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-sm text-muted-foreground">No jobs found</td></tr>
              ) : jobs.map((j) => (
                <tr key={j.id} className="border-b border-border hover:bg-muted/30 cursor-pointer" onClick={() => setSelected(j)} data-testid={`row-job-${j.id}`}>
                  <td className="px-4 py-3 font-bold text-muted-foreground">#{j.id}</td>
                  <td className="px-4 py-3 font-semibold">{j.leadName ?? `Lead #${j.leadId}`}</td>
                  <td className="px-4 py-3 text-muted-foreground capitalize text-xs">{j.serviceType}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{j.scheduledDate}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{j.city}</td>
                  <td className="px-4 py-3 text-xs">{j.assignedTo ?? <span className="text-muted-foreground">Unassigned</span>}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[j.status] ?? "bg-muted"}`}>
                      {j.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3"><ChevronDown size={14} className="text-muted-foreground -rotate-90" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {selected && <JobDrawer job={selected} onClose={() => setSelected(null)} />}
    </DashboardLayout>
  );
}
