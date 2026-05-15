import { useState } from "react";
import { DashboardLayout } from "./DashboardLayout";
import { useListLeads, useUpdateLead, useCreateLead } from "@workspace/api-client-react";
import { getListLeadsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Search, X, ChevronDown } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-500/10 text-blue-700",
  contacted: "bg-purple-500/10 text-purple-700",
  quoted: "bg-secondary/10 text-yellow-700",
  booked: "bg-green-500/10 text-green-700",
  closed: "bg-green-700/10 text-green-800",
  lost: "bg-red-500/10 text-red-700",
};

const STATUSES = ["new", "contacted", "quoted", "booked", "closed", "lost"];

type Lead = {
  id: number; name: string; email: string; phone: string; address: string;
  city: string; serviceInterest: string; status: string; source: string;
  notes?: string | null; createdAt: string; updatedAt: string;
};

function LeadDrawer({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const updateLead = useUpdateLead();
  const qc = useQueryClient();
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.notes ?? "");

  const save = () => {
    updateLead.mutate(
      { id: lead.id, data: { status: status as "new" | "contacted" | "quoted" | "booked" | "closed" | "lost", notes } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListLeadsQueryKey() });
          onClose();
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-md w-full max-w-lg p-6 space-y-4 z-10">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-black uppercase tracking-tight" data-testid="drawer-lead-name">{lead.name}</h3>
            <p className="text-xs text-muted-foreground">{lead.city} · {lead.serviceInterest}</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded-sm"><X size={16} /></button>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Phone</span><br />{lead.phone}</div>
          <div><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Email</span><br />{lead.email}</div>
          <div className="col-span-2"><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Address</span><br />{lead.address}</div>
          <div><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Source</span><br />{lead.source}</div>
          <div><span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Created</span><br />{new Date(lead.createdAt).toLocaleDateString()}</div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" data-testid="select-lead-status">
            {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-sm border border-border bg-background text-sm resize-none" data-testid="textarea-lead-notes" />
        </div>
        <div className="flex gap-3 pt-1">
          <button onClick={save} disabled={updateLead.isPending} className="flex-1 h-9 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm disabled:opacity-60" data-testid="button-save-lead">
            {updateLead.isPending ? "Saving..." : "Save Changes"}
          </button>
          <button onClick={onClose} className="h-9 px-4 border border-border rounded-sm text-sm font-semibold">Cancel</button>
        </div>
      </div>
    </div>
  );
}

function NewLeadModal({ onClose }: { onClose: () => void }) {
  const createLead = useCreateLead();
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", city: "", serviceInterest: "sealcoating", source: "direct" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    createLead.mutate({ data: form }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListLeadsQueryKey() });
        onClose();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <form onSubmit={submit} className="relative bg-card border border-border rounded-md w-full max-w-md p-6 space-y-4 z-10">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-black uppercase tracking-tight text-sm">New Lead</h3>
          <button type="button" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="block text-xs font-bold uppercase tracking-wide mb-1">Name *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" data-testid="input-new-lead-name" /></div>
          <div><label className="block text-xs font-bold uppercase tracking-wide mb-1">Phone *</label><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" data-testid="input-new-lead-phone" /></div>
        </div>
        <div><label className="block text-xs font-bold uppercase tracking-wide mb-1">Email *</label><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="block text-xs font-bold uppercase tracking-wide mb-1">Address *</label><input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" /></div>
          <div><label className="block text-xs font-bold uppercase tracking-wide mb-1">City *</label><input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" /></div>
        </div>
        <div><label className="block text-xs font-bold uppercase tracking-wide mb-1">Service</label>
          <select value={form.serviceInterest} onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm">
            <option value="sealcoating">Sealcoating</option>
            <option value="crack-sealing">Crack Sealing</option>
            <option value="line-striping">Line Striping</option>
            <option value="commercial">Commercial</option>
          </select>
        </div>
        <button type="submit" disabled={createLead.isPending} className="w-full h-9 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm" data-testid="button-submit-new-lead">
          {createLead.isPending ? "Creating..." : "Create Lead"}
        </button>
      </form>
    </div>
  );
}

export default function Leads() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [selected, setSelected] = useState<Lead | null>(null);
  const [showNew, setShowNew] = useState(false);

  const { data: leads = [], isLoading } = useListLeads(
    { status: filterStatus || undefined, search: search || undefined },
    { query: { queryKey: getListLeadsQueryKey({ status: filterStatus || undefined, search: search || undefined }) } }
  );

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex gap-2 flex-wrap">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search leads..."
                className="h-9 pl-8 pr-3 rounded-sm border border-border bg-background text-sm w-48"
                data-testid="input-search-leads"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-9 px-3 rounded-sm border border-border bg-background text-sm"
              data-testid="select-filter-status"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
          <button
            onClick={() => setShowNew(true)}
            className="h-9 px-4 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-xs flex items-center gap-2 hover:bg-secondary/90 transition-colors"
            data-testid="button-new-lead"
          >
            <Plus size={14} /> New Lead
          </button>
        </div>

        <div className="border border-border rounded-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted border-b border-border">
              <tr>
                {["Name", "City", "Service", "Status", "Created", ""].map((h) => (
                  <th key={h} className="text-left text-xs font-bold uppercase tracking-wide px-4 py-3 text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-border">
                    {[...Array(6)].map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted rounded animate-pulse" /></td>)}
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-sm text-muted-foreground">No leads found</td></tr>
              ) : leads.map((lead) => (
                <tr key={lead.id} className="border-b border-border hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => setSelected(lead)} data-testid={`row-lead-${lead.id}`}>
                  <td className="px-4 py-3 font-semibold">{lead.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{lead.city}</td>
                  <td className="px-4 py-3 text-muted-foreground capitalize">{lead.serviceInterest}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[lead.status] ?? "bg-muted text-muted-foreground"}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(lead.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    <ChevronDown size={14} className="text-muted-foreground -rotate-90" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && <LeadDrawer lead={selected} onClose={() => setSelected(null)} />}
      {showNew && <NewLeadModal onClose={() => setShowNew(false)} />}
    </DashboardLayout>
  );
}
