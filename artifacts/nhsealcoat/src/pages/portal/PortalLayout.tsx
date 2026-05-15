import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Clock, Briefcase, BarChart2, LogOut, Menu, X, ChevronRight } from "lucide-react";
import { useListEmployees } from "@workspace/api-client-react";

const PORTAL_KEY = "portal_authed";
const PORTAL_EMP_ID = "portal_employee_id";
const PORTAL_EMP_NAME = "portal_employee_name";

type Employee = { id: number; name: string; pin: string; status: string };

export function usePortalAuth() {
  const [authed, setAuthed] = useState(() => localStorage.getItem(PORTAL_KEY) === "true");
  const [employeeId, setEmployeeId] = useState(() => {
    const v = localStorage.getItem(PORTAL_EMP_ID);
    return v ? parseInt(v, 10) : null;
  });
  const [employeeName, setEmployeeName] = useState(() => localStorage.getItem(PORTAL_EMP_NAME) ?? "");

  const login = (empId: number, empName: string) => {
    localStorage.setItem(PORTAL_KEY, "true");
    localStorage.setItem(PORTAL_EMP_ID, String(empId));
    localStorage.setItem(PORTAL_EMP_NAME, empName);
    setAuthed(true);
    setEmployeeId(empId);
    setEmployeeName(empName);
  };

  const logout = () => {
    localStorage.removeItem(PORTAL_KEY);
    localStorage.removeItem(PORTAL_EMP_ID);
    localStorage.removeItem(PORTAL_EMP_NAME);
    setAuthed(false);
    setEmployeeId(null);
    setEmployeeName("");
  };

  return { authed, employeeId, employeeName, login, logout };
}

function PortalLogin({ onLogin }: { onLogin: (id: number, name: string) => void }) {
  const { data: employees = [] } = useListEmployees(
    { status: "active" },
    { query: { queryKey: ["listEmployees", "active"] } }
  );
  const [selectedId, setSelectedId] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = (employees as Employee[]).find((e) => String(e.id) === selectedId);
    if (!emp) { setError(true); return; }
    if (emp.pin === pin) {
      onLogin(emp.id, emp.name);
      setError(false);
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 font-black text-xl text-primary-foreground tracking-tight uppercase mb-8">
          <div className="w-8 h-8 bg-secondary rounded-sm flex items-center justify-center text-secondary-foreground text-xs font-black">NH</div>
          Crew Portal
        </div>
        <form onSubmit={handleSubmit} className="bg-card rounded-md p-6 space-y-4 border border-border">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Select Your Name</label>
            <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}
              className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
              data-testid="select-portal-employee">
              <option value="">Choose your name…</option>
              {(employees as Employee[]).map((emp) => (
                <option key={emp.id} value={String(emp.id)}>{emp.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">PIN</label>
            <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} maxLength={4}
              className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50 tracking-[0.5em] font-bold"
              placeholder="••••" data-testid="input-portal-pin" />
            {error && <p className="text-xs text-destructive mt-1 font-semibold">Incorrect PIN or name</p>}
          </div>
          <button type="submit"
            className="w-full h-10 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm"
            data-testid="button-portal-login">
            Login
          </button>
          <p className="text-xs text-muted-foreground text-center">Default PIN: 1234 · Ask manager to change</p>
        </form>
      </div>
    </div>
  );
}

const navItems = [
  { href: "/portal/dashboard", label: "My Dashboard", icon: Clock, exact: true },
  { href: "/portal/my-jobs", label: "My Jobs", icon: Briefcase },
  { href: "/portal/my-hours", label: "My Hours", icon: BarChart2 },
];

export function PortalLayout({ children, employeeName, logout }: { children: React.ReactNode; employeeName: string; logout: () => void }) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-background">
      <aside className={`fixed inset-y-0 left-0 z-50 w-56 bg-primary text-primary-foreground flex flex-col transform transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:relative md:translate-x-0`}>
        <div className="flex items-center gap-2 px-4 h-16 border-b border-primary-foreground/10 flex-shrink-0">
          <div className="w-7 h-7 bg-secondary rounded-sm flex items-center justify-center text-secondary-foreground text-xs font-black">NH</div>
          <span className="font-black text-sm uppercase tracking-tight">Crew Portal</span>
        </div>
        <div className="px-4 py-3 border-b border-primary-foreground/10">
          <div className="text-xs font-black text-primary-foreground/70 uppercase tracking-wide">Logged in as</div>
          <div className="text-sm font-black text-primary-foreground">{employeeName}</div>
        </div>
        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map((item) => {
            const active = item.exact ? location === item.href : location.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-semibold transition-colors ${active ? "bg-secondary text-secondary-foreground" : "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"}`}>
                <item.icon size={15} />
                {item.label}
                {active && <ChevronRight size={12} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>
        <div className="px-2 py-4 border-t border-primary-foreground/10 space-y-1">
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-semibold text-primary-foreground/60 hover:text-primary-foreground transition-colors">
            Manager Portal
          </Link>
          <button onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-semibold text-primary-foreground/60 hover:text-primary-foreground transition-colors">
            <LogOut size={15} /> Logout
          </button>
        </div>
      </aside>
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)} />}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border flex items-center px-4 gap-4 bg-background flex-shrink-0">
          <button className="md:hidden p-1.5" onClick={() => setSidebarOpen(true)}>
            <Menu size={18} />
          </button>
          <h1 className="font-black uppercase tracking-tight text-sm">
            {navItems.find((n) => n.exact ? location === n.href : location.startsWith(n.href))?.label ?? "Portal"}
          </h1>
        </header>
        <main className="flex-1 p-4 md:p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

export function PortalGuard({ children }: { children: (props: { employeeId: number; employeeName: string; logout: () => void }) => React.ReactNode }) {
  const { authed, employeeId, employeeName, login, logout } = usePortalAuth();
  if (!authed || !employeeId) return <PortalLogin onLogin={login} />;
  return <>{children({ employeeId, employeeName, logout })}</>;
}
