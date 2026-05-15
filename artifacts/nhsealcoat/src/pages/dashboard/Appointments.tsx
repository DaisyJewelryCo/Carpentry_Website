import { useState } from "react";
import { DashboardLayout } from "./DashboardLayout";
import { useListAppointments, useUpdateAppointment } from "@workspace/api-client-react";
import { getListAppointmentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-700",
  confirmed: "bg-blue-500/10 text-blue-700",
  completed: "bg-green-500/10 text-green-700",
  cancelled: "bg-red-500/10 text-red-700",
  no_show: "bg-orange-500/10 text-orange-700",
};

type Appt = {
  id: number; leadId: number; leadName?: string | null; serviceType: string;
  scheduledDate: string; scheduledTime: string; address: string; city: string;
  status: string; notes?: string | null; createdAt: string; updatedAt: string;
};

function ApptModal({ appt, onClose }: { appt: Appt; onClose: () => void }) {
  const update = useUpdateAppointment();
  const qc = useQueryClient();
  const [status, setStatus] = useState(appt.status);

  const save = () => {
    update.mutate(
      { id: appt.id, data: { status: status as "pending" | "confirmed" | "completed" | "cancelled" | "no_show" } },
      { onSuccess: () => { qc.invalidateQueries({ queryKey: getListAppointmentsQueryKey() }); onClose(); } }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-md w-full max-w-sm p-5 space-y-4 z-10">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-black uppercase tracking-tight text-sm">{appt.leadName ?? `Lead #${appt.leadId}`}</h3>
            <p className="text-xs text-muted-foreground">{appt.scheduledDate} at {appt.scheduledTime}</p>
          </div>
          <button onClick={onClose}><X size={16} /></button>
        </div>
        <div className="space-y-2 text-sm">
          <div><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Service</span><br />{appt.serviceType}</div>
          <div><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Address</span><br />{appt.address}, {appt.city}</div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" data-testid="select-appt-status">
            {["pending", "confirmed", "completed", "cancelled", "no_show"].map((s) => <option key={s} value={s}>{s.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}</option>)}
          </select>
        </div>
        <div className="flex gap-3">
          <button onClick={save} disabled={update.isPending} className="flex-1 h-9 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm" data-testid="button-save-appt">Save</button>
          <button onClick={onClose} className="h-9 px-4 border border-border rounded-sm text-sm">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function Appointments() {
  const [filterStatus, setFilterStatus] = useState("");
  const [selected, setSelected] = useState<Appt | null>(null);

  const { data: appts = [], isLoading } = useListAppointments(
    { status: filterStatus || undefined },
    { query: { queryKey: getListAppointmentsQueryKey({ status: filterStatus || undefined }) } }
  );

  const grouped: Record<string, Appt[]> = {};
  for (const a of appts) {
    if (!grouped[a.scheduledDate]) grouped[a.scheduledDate] = [];
    grouped[a.scheduledDate].push(a);
  }
  const dates = Object.keys(grouped).sort();

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="h-9 px-3 rounded-sm border border-border bg-background text-sm" data-testid="select-filter-appt-status">
            <option value="">All Statuses</option>
            {["pending", "confirmed", "completed", "cancelled", "no_show"].map((s) => <option key={s} value={s}>{s.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}</option>)}
          </select>
          <span className="text-xs text-muted-foreground font-semibold">{appts.length} appointments</span>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-muted rounded-sm animate-pulse" />)}
          </div>
        ) : dates.length === 0 ? (
          <div className="text-center py-16 text-sm text-muted-foreground border border-border rounded-sm">No appointments found</div>
        ) : (
          <div className="space-y-6">
            {dates.map((date) => (
              <div key={date}>
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="font-black uppercase tracking-tight text-sm">{new Date(date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</h3>
                  <div className="h-px flex-1 bg-border" />
                </div>
                <div className="space-y-2">
                  {grouped[date].map((a) => (
                    <div
                      key={a.id}
                      className="border border-border rounded-sm p-4 flex items-center justify-between cursor-pointer hover:border-secondary transition-colors"
                      onClick={() => setSelected(a)}
                      data-testid={`card-appt-${a.id}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-xs font-black text-muted-foreground w-12 flex-shrink-0">{a.scheduledTime}</div>
                        <div>
                          <div className="font-semibold text-sm">{a.leadName ?? `Lead #${a.leadId}`}</div>
                          <div className="text-xs text-muted-foreground">{a.serviceType} · {a.city}</div>
                        </div>
                      </div>
                      <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[a.status] ?? "bg-muted"}`}>
                        {a.status.replace("_", " ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {selected && <ApptModal appt={selected} onClose={() => setSelected(null)} />}
    </DashboardLayout>
  );
}
