import { useState } from "react";
import { DashboardLayout } from "./DashboardLayout";
import { useListEquipment, useCreateEquipment, useUpdateEquipment } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, X, Wrench } from "lucide-react";

type EquipmentItem = {
  id: number; name: string; category: string; status: string;
  serialNumber?: string | null; assignedJobId?: number | null; notes?: string | null;
  createdAt: string; updatedAt: string;
};

const STATUS_COLORS: Record<string, string> = {
  available: "bg-green-500/10 text-green-700",
  in_use: "bg-secondary/10 text-yellow-700",
  maintenance: "bg-red-500/10 text-red-700",
};

const CATEGORIES = ["Sprayer", "Squeegee", "Truck", "Trailer", "Compressor", "Line Striper", "Safety", "Other"];

const emptyForm = { name: "", category: "Sprayer", status: "available", serialNumber: "", notes: "" };

function EquipmentModal({ item, onClose }: { item?: EquipmentItem; onClose: () => void }) {
  const qc = useQueryClient();
  const create = useCreateEquipment();
  const update = useUpdateEquipment();
  const [form, setForm] = useState(item ? {
    name: item.name, category: item.category, status: item.status,
    serialNumber: item.serialNumber ?? "", notes: item.notes ?? "",
  } : emptyForm);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const invalidate = () => { qc.invalidateQueries({ queryKey: ["listEquipment"] }); onClose(); };

  const save = () => {
    if (item) {
      update.mutate({ id: item.id, data: form as Parameters<typeof update.mutate>[0]["data"] }, { onSuccess: invalidate });
    } else {
      create.mutate({ data: form as Parameters<typeof create.mutate>[0]["data"] }, { onSuccess: invalidate });
    }
  };

  const isPending = create.isPending || update.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-md w-full max-w-sm p-6 space-y-4 z-10">
        <div className="flex items-center justify-between">
          <h3 className="font-black uppercase tracking-tight text-sm">{item ? "Edit Equipment" : "Add Equipment"}</h3>
          <button onClick={onClose}><X size={16} /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Name</label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)}
              className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" placeholder="e.g., Spray Rig #1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Category</label>
              <select value={form.category} onChange={(e) => set("category", e.target.value)}
                className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Status</label>
              <select value={form.status} onChange={(e) => set("status", e.target.value)}
                className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm">
                <option value="available">Available</option>
                <option value="in_use">In Use</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Serial Number</label>
            <input value={form.serialNumber} onChange={(e) => set("serialNumber", e.target.value)}
              className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" placeholder="Optional" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Notes</label>
            <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2}
              className="w-full px-3 py-2 rounded-sm border border-border bg-background text-sm resize-none" />
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={save} disabled={isPending || !form.name}
            className="flex-1 h-9 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm disabled:opacity-50">
            {isPending ? "Saving…" : item ? "Save Changes" : "Add Equipment"}
          </button>
          <button onClick={onClose} className="h-9 px-4 border border-border rounded-sm text-sm">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function Equipment() {
  const [modal, setModal] = useState<"add" | EquipmentItem | null>(null);
  const [filterStatus, setFilterStatus] = useState("");

  const { data: items = [], isLoading } = useListEquipment(
    { status: filterStatus || undefined },
    { query: { queryKey: ["listEquipment", filterStatus] } }
  );

  const equipment = items as EquipmentItem[];
  const available = equipment.filter((e) => e.status === "available").length;
  const inUse = equipment.filter((e) => e.status === "in_use").length;
  const maintenance = equipment.filter((e) => e.status === "maintenance").length;

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Available", value: available, color: "text-green-600" },
            { label: "In Use", value: inUse, color: "text-yellow-600" },
            { label: "Maintenance", value: maintenance, color: "text-red-600" },
          ].map(({ label, value, color }) => (
            <div key={label} className="border border-border rounded-sm p-3 text-center">
              <div className={`text-2xl font-black ${color}`}>{value}</div>
              <div className="text-xs text-muted-foreground font-semibold">{label}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-2">
            {["", "available", "in_use", "maintenance"].map((s) => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`h-8 px-3 rounded-sm text-xs font-bold uppercase tracking-wide transition-colors border ${filterStatus === s ? "bg-secondary text-secondary-foreground border-secondary" : "border-border"}`}>
                {s === "" ? "All" : s.replace("_", " ")}
              </button>
            ))}
          </div>
          <button onClick={() => setModal("add")}
            className="inline-flex items-center gap-2 h-9 px-4 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm"
            data-testid="button-add-equipment">
            <Plus size={14} /> Add Equipment
          </button>
        </div>

        <div className="border border-border rounded-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted border-b border-border">
              <tr>
                {["Name", "Category", "Serial #", "Status", "Notes", ""].map((h) => (
                  <th key={h} className="text-left text-xs font-bold uppercase tracking-wide px-4 py-3 text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i} className="border-b border-border">
                    <td colSpan={6} className="px-4 py-3"><div className="h-4 bg-muted rounded animate-pulse" /></td>
                  </tr>
                ))
              ) : equipment.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-sm text-muted-foreground">
                  <Wrench className="mx-auto mb-2 text-muted-foreground" size={24} />
                  No equipment added yet
                </td></tr>
              ) : equipment.map((item) => (
                <tr key={item.id} className="border-b border-border hover:bg-muted/30 cursor-pointer" onClick={() => setModal(item)}
                  data-testid={`row-equipment-${item.id}`}>
                  <td className="px-4 py-3 font-semibold">{item.name}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{item.category}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{item.serialNumber ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[item.status] ?? "bg-muted"}`}>
                      {item.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground truncate max-w-[160px]">{item.notes ?? "—"}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-secondary">Edit</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal === "add" && <EquipmentModal onClose={() => setModal(null)} />}
      {modal && modal !== "add" && <EquipmentModal item={modal as EquipmentItem} onClose={() => setModal(null)} />}
    </DashboardLayout>
  );
}
