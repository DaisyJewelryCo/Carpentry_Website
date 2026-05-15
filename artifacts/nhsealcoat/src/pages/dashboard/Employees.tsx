import { useState } from "react";
import { DashboardLayout } from "./DashboardLayout";
import { useListEmployees, useCreateEmployee, useUpdateEmployee, useDeleteEmployee } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { X, Plus, Phone, Mail, Star, Briefcase } from "lucide-react";

const ROLE_COLORS: Record<string, string> = {
  manager: "bg-purple-500/10 text-purple-700",
  worker: "bg-blue-500/10 text-blue-700",
};

const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-500/10 text-green-700",
  inactive: "bg-muted text-muted-foreground",
  on_leave: "bg-secondary/10 text-yellow-700",
};

type Employee = {
  id: number; name: string; role: string; phone: string; email: string;
  skills?: string | null; status: string; hourlyRate: number; pin: string;
  notes?: string | null; createdAt: string; updatedAt: string;
};

const emptyForm = { name: "", role: "worker", phone: "", email: "", skills: "", status: "active", hourlyRate: 25, pin: "1234", notes: "" };

function EmployeeModal({ employee, onClose }: { employee?: Employee; onClose: () => void }) {
  const qc = useQueryClient();
  const create = useCreateEmployee();
  const update = useUpdateEmployee();
  const [form, setForm] = useState(employee ? {
    name: employee.name, role: employee.role, phone: employee.phone, email: employee.email,
    skills: employee.skills ?? "", status: employee.status, hourlyRate: employee.hourlyRate,
    pin: employee.pin, notes: employee.notes ?? "",
  } : emptyForm);

  const set = (k: string, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  const save = () => {
    const onSuccess = () => { qc.invalidateQueries({ queryKey: ["listEmployees"] }); onClose(); };
    if (employee) {
      update.mutate({ id: employee.id, data: form as Parameters<typeof update.mutate>[0]["data"] }, { onSuccess });
    } else {
      create.mutate({ data: form as Parameters<typeof create.mutate>[0]["data"] }, { onSuccess });
    }
  };

  const isPending = create.isPending || update.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-md w-full max-w-md p-6 space-y-4 z-10 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="font-black uppercase tracking-tight text-sm">{employee ? "Edit Employee" : "Add Employee"}</h3>
          <button onClick={onClose}><X size={16} /></button>
        </div>
        <div className="space-y-3">
          {[
            { label: "Full Name", key: "name", type: "text" },
            { label: "Phone", key: "phone", type: "tel" },
            { label: "Email", key: "email", type: "email" },
            { label: "Skills", key: "skills", type: "text" },
            { label: "Hourly Rate ($)", key: "hourlyRate", type: "number" },
            { label: "Portal PIN", key: "pin", type: "text" },
          ].map(({ label, key, type }) => (
            <div key={key}>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">{label}</label>
              <input type={type} value={String((form as Record<string, unknown>)[key] ?? "")}
                onChange={(e) => set(key, type === "number" ? parseFloat(e.target.value) : e.target.value)}
                className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm" />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Role</label>
              <select value={form.role} onChange={(e) => set("role", e.target.value)} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm">
                <option value="worker">Worker</option>
                <option value="manager">Manager</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Status</label>
              <select value={form.status} onChange={(e) => set("status", e.target.value)} className="w-full h-9 px-3 rounded-sm border border-border bg-background text-sm">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="on_leave">On Leave</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Notes</label>
            <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2}
              className="w-full px-3 py-2 rounded-sm border border-border bg-background text-sm resize-none" />
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={save} disabled={isPending}
            className="flex-1 h-9 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm disabled:opacity-50">
            {isPending ? "Saving…" : employee ? "Save Changes" : "Add Employee"}
          </button>
          <button onClick={onClose} className="h-9 px-4 border border-border rounded-sm text-sm">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function Employees() {
  const [modal, setModal] = useState<"add" | Employee | null>(null);
  const [filterStatus, setFilterStatus] = useState("");
  const { data: employees = [], isLoading } = useListEmployees(
    { status: filterStatus || undefined },
    { query: { queryKey: ["listEmployees", filterStatus] } }
  );

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            className="h-9 px-3 rounded-sm border border-border bg-background text-sm">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on_leave">On Leave</option>
          </select>
          <button onClick={() => setModal("add")}
            className="inline-flex items-center gap-2 h-9 px-4 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm"
            data-testid="button-add-employee">
            <Plus size={14} /> Add Employee
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="border border-border rounded-sm p-4 space-y-3">
                <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
              </div>
            ))
          ) : employees.length === 0 ? (
            <div className="col-span-3 text-center py-16 text-sm text-muted-foreground border border-border rounded-sm">
              No employees yet. Add your first team member.
            </div>
          ) : (employees as Employee[]).map((emp) => (
            <button key={emp.id} onClick={() => setModal(emp)}
              className="border border-border rounded-sm p-4 text-left hover:border-secondary transition-colors space-y-3"
              data-testid={`card-employee-${emp.id}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-black text-sm flex-shrink-0">
                    {emp.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <div className="font-black text-sm">{emp.name}</div>
                    <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${ROLE_COLORS[emp.role] ?? "bg-muted"}`}>
                      {emp.role}
                    </span>
                  </div>
                </div>
                <span className={`inline-flex px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[emp.status] ?? "bg-muted"}`}>
                  {emp.status.replace("_", " ")}
                </span>
              </div>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-2"><Phone size={11} />{emp.phone}</div>
                <div className="flex items-center gap-2"><Mail size={11} />{emp.email}</div>
                {emp.skills && <div className="flex items-center gap-2"><Star size={11} />{emp.skills}</div>}
                <div className="flex items-center gap-2"><Briefcase size={11} />${emp.hourlyRate}/hr</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {modal === "add" && <EmployeeModal onClose={() => setModal(null)} />}
      {modal && modal !== "add" && <EmployeeModal employee={modal as Employee} onClose={() => setModal(null)} />}
    </DashboardLayout>
  );
}
