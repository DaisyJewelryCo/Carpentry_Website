import { useState } from "react";
import { DashboardLayout } from "./DashboardLayout";
import { useListJobs, useListJobAssignments, useListEmployees, useCreateJobAssignment, useDeleteJobAssignment } from "@workspace/api-client-react";
import { getListJobsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { X, Plus, MapPin, Calendar, User } from "lucide-react";

type Job = {
  id: number; leadName?: string | null; serviceType: string; address: string;
  city: string; scheduledDate: string; status: string; totalPrice?: number | null;
};
type Assignment = { id: number; jobId: number; employeeId: number; employeeName: string; role: string; assignedAt: string };
type Employee = { id: number; name: string; role: string; status: string };

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-blue-500/10 text-blue-700",
  in_progress: "bg-secondary/10 text-yellow-700",
  completed: "bg-green-500/10 text-green-700",
  invoiced: "bg-purple-500/10 text-purple-700",
};

const ROLE_LABELS: Record<string, string> = { crew_lead: "Lead", crew_member: "Member" };

export default function AssignmentBoard() {
  const qc = useQueryClient();
  const [filterStatus, setFilterStatus] = useState("scheduled");
  const [addingTo, setAddingTo] = useState<number | null>(null);
  const [selectedEmp, setSelectedEmp] = useState("");
  const [selectedRole, setSelectedRole] = useState("crew_member");

  const { data: jobs = [], isLoading: jobsLoading } = useListJobs(
    { status: filterStatus || undefined },
    { query: { queryKey: getListJobsQueryKey({ status: filterStatus || undefined }) } }
  );
  const { data: assignments = [], isLoading: assignLoading } = useListJobAssignments(
    {},
    { query: { queryKey: ["listJobAssignments"] } }
  );
  const { data: employees = [] } = useListEmployees(
    { status: "active" },
    { query: { queryKey: ["listEmployees", "active"] } }
  );

  const createAssignment = useCreateJobAssignment();
  const deleteAssignment = useDeleteJobAssignment();

  const assignmentsForJob = (jobId: number) =>
    (assignments as Assignment[]).filter((a) => a.jobId === jobId);

  const handleAssign = (jobId: number) => {
    if (!selectedEmp) return;
    createAssignment.mutate(
      { data: { jobId, employeeId: parseInt(selectedEmp), role: selectedRole as "crew_lead" | "crew_member" } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: ["listJobAssignments"] });
          setAddingTo(null);
          setSelectedEmp("");
          setSelectedRole("crew_member");
        },
      }
    );
  };

  const handleRemove = (assignmentId: number) => {
    deleteAssignment.mutate(
      { id: assignmentId },
      { onSuccess: () => qc.invalidateQueries({ queryKey: ["listJobAssignments"] }) }
    );
  };

  const isLoading = jobsLoading || assignLoading;

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Filter:</span>
          {["scheduled", "in_progress", ""].map((s) => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`h-8 px-3 rounded-sm text-xs font-bold uppercase tracking-wide transition-colors border ${filterStatus === s ? "bg-secondary text-secondary-foreground border-secondary" : "border-border"}`}>
              {s === "" ? "All" : s.replace("_", " ")}
            </button>
          ))}
          <span className="ml-auto text-xs text-muted-foreground">{(jobs as Job[]).length} jobs</span>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="border border-border rounded-sm p-4 space-y-3">
                <div className="h-4 bg-muted rounded animate-pulse" />
                <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
              </div>
            ))}
          </div>
        ) : (jobs as Job[]).length === 0 ? (
          <div className="text-center py-16 text-sm text-muted-foreground border border-border rounded-sm">
            No jobs match this filter.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {(jobs as Job[]).map((job) => {
              const jobAssignments = assignmentsForJob(job.id);
              const isAdding = addingTo === job.id;
              return (
                <div key={job.id} className="border border-border rounded-sm p-4 space-y-3" data-testid={`card-job-${job.id}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-black text-sm">#{job.id} — {job.leadName ?? "Customer"}</div>
                      <div className="text-xs text-muted-foreground capitalize">{job.serviceType}</div>
                    </div>
                    <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide flex-shrink-0 ${STATUS_COLORS[job.status] ?? "bg-muted"}`}>
                      {job.status.replace("_", " ")}
                    </span>
                  </div>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar size={10} />{job.scheduledDate}</span>
                    <span className="flex items-center gap-1"><MapPin size={10} />{job.city}</span>
                    {job.totalPrice && <span className="font-semibold text-primary">${job.totalPrice.toFixed(0)}</span>}
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <User size={10} /> Assigned Crew
                    </div>
                    {jobAssignments.length === 0 ? (
                      <div className="text-xs text-muted-foreground italic">No crew assigned yet</div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {jobAssignments.map((a) => (
                          <div key={a.id} className="inline-flex items-center gap-1 h-6 pl-2 pr-1 rounded-sm bg-primary text-primary-foreground text-xs font-semibold">
                            {a.employeeName}
                            <span className="text-primary-foreground/60 text-[9px]"> {ROLE_LABELS[a.role]}</span>
                            <button onClick={() => handleRemove(a.id)} className="ml-1 hover:text-red-300 transition-colors">
                              <X size={10} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {isAdding ? (
                    <div className="space-y-2 pt-1 border-t border-border">
                      <div className="flex gap-2">
                        <select value={selectedEmp} onChange={(e) => setSelectedEmp(e.target.value)}
                          className="flex-1 h-8 px-2 rounded-sm border border-border bg-background text-xs">
                          <option value="">Select employee…</option>
                          {(employees as Employee[]).filter((e) => !jobAssignments.some((a) => a.employeeId === e.id)).map((e) => (
                            <option key={e.id} value={String(e.id)}>{e.name}</option>
                          ))}
                        </select>
                        <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}
                          className="w-24 h-8 px-2 rounded-sm border border-border bg-background text-xs">
                          <option value="crew_member">Member</option>
                          <option value="crew_lead">Lead</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleAssign(job.id)} disabled={!selectedEmp || createAssignment.isPending}
                          className="flex-1 h-7 bg-secondary text-secondary-foreground rounded-sm text-xs font-bold uppercase tracking-wide disabled:opacity-50">
                          {createAssignment.isPending ? "…" : "Assign"}
                        </button>
                        <button onClick={() => { setAddingTo(null); setSelectedEmp(""); }}
                          className="h-7 px-3 border border-border rounded-sm text-xs">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => { setAddingTo(job.id); setSelectedEmp(""); }}
                      className="inline-flex items-center gap-1.5 h-7 px-3 border border-dashed border-border rounded-sm text-xs text-muted-foreground hover:border-secondary hover:text-secondary transition-colors"
                      data-testid={`button-assign-${job.id}`}>
                      <Plus size={11} /> Assign Crew
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
