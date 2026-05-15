import { Link, useLocation } from "wouter";
import { useState } from "react";
import {
  LayoutDashboard, Users, FileText, Calendar, Briefcase, MessageSquare,
  LogOut, Menu, ChevronRight, Clock, KanbanSquare, Wrench, UserCheck
} from "lucide-react";

type NavItemDef = { href: string; label: string; icon: React.ComponentType<{ size?: number; className?: string }>; exact?: boolean };
type NavGroup = { label: string; items: NavItemDef[] };

const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    ],
  },
  {
    label: "Customers",
    items: [
      { href: "/dashboard/leads", label: "Leads", icon: Users },
      { href: "/dashboard/quotes", label: "Quotes", icon: FileText },
      { href: "/dashboard/appointments", label: "Appointments", icon: Calendar },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/dashboard/jobs", label: "Jobs", icon: Briefcase },
      { href: "/dashboard/assignments", label: "Assignment Board", icon: KanbanSquare },
      { href: "/dashboard/time-clock", label: "Time Clock", icon: Clock },
      { href: "/dashboard/chat", label: "Chat Inbox", icon: MessageSquare },
    ],
  },
  {
    label: "Team",
    items: [
      { href: "/dashboard/employees", label: "Employees", icon: UserCheck },
      { href: "/dashboard/equipment", label: "Equipment", icon: Wrench },
    ],
  },
];

const allNavItems = navGroups.flatMap((g) => g.items);

export function useAuth() {
  const [authed, setAuthed] = useState(() => localStorage.getItem("staff_authed") === "true");
  const login = (pass: string) => {
    if (pass === "password123") {
      localStorage.setItem("staff_authed", "true");
      setAuthed(true);
      return true;
    }
    return false;
  };
  const logout = () => {
    localStorage.removeItem("staff_authed");
    setAuthed(false);
  };
  return { authed, login, logout };
}

function LoginScreen({ onLogin }: { onLogin: (p: string) => boolean }) {
  const [pass, setPass] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onLogin(pass)) setError(true);
    else setError(false);
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 font-black text-xl text-primary-foreground tracking-tight uppercase mb-8">
          <div className="w-8 h-8 bg-secondary rounded-sm flex items-center justify-center text-secondary-foreground text-xs font-black">NH</div>
          Staff Portal
        </div>
        <form onSubmit={handleSubmit} className="bg-card rounded-md p-6 space-y-4 border border-border">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Password</label>
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
              placeholder="Enter staff password"
              data-testid="input-staff-password"
              autoFocus
            />
            {error && <p className="text-xs text-destructive mt-1 font-semibold">Incorrect password</p>}
          </div>
          <button
            type="submit"
            className="w-full h-10 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm"
            data-testid="button-staff-login"
          >
            Login
          </button>
          <p className="text-xs text-muted-foreground text-center">Hint: staff / password123</p>
        </form>
      </div>
    </div>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { authed, login, logout } = useAuth();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!authed) return <LoginScreen onLogin={login} />;

  const activeLabel = allNavItems.find((n) => n.exact ? location === n.href : location.startsWith(n.href))?.label ?? "Dashboard";

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-56 bg-primary text-primary-foreground flex flex-col transform transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:relative md:translate-x-0`}>
        <div className="flex items-center gap-2 px-4 h-16 border-b border-primary-foreground/10 flex-shrink-0">
          <div className="w-7 h-7 bg-secondary rounded-sm flex items-center justify-center text-secondary-foreground text-xs font-black">NH</div>
          <span className="font-black text-sm uppercase tracking-tight">Staff Portal</span>
        </div>
        <nav className="flex-1 py-3 px-2 space-y-4 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-1 text-[9px] font-black uppercase tracking-widest text-primary-foreground/30">{group.label}</div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = item.exact ? location === item.href : location.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-sm text-sm font-semibold transition-colors ${active ? "bg-secondary text-secondary-foreground" : "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"}`}
                      data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <item.icon size={14} />
                      <span className="truncate">{item.label}</span>
                      {active && <ChevronRight size={11} className="ml-auto flex-shrink-0" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="px-2 py-4 border-t border-primary-foreground/10 space-y-0.5">
          <Link href="/portal/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-sm text-sm font-semibold text-primary-foreground/60 hover:text-primary-foreground transition-colors">
            <Users size={14} /> Crew Portal
          </Link>
          <Link href="/" className="flex items-center gap-3 px-3 py-2 rounded-sm text-sm font-semibold text-primary-foreground/60 hover:text-primary-foreground transition-colors">
            View Site
          </Link>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-sm text-sm font-semibold text-primary-foreground/60 hover:text-primary-foreground transition-colors"
            data-testid="button-logout"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border flex items-center px-4 gap-4 bg-background flex-shrink-0">
          <button className="md:hidden p-1.5" onClick={() => setSidebarOpen(true)} data-testid="button-sidebar-toggle">
            <Menu size={18} />
          </button>
          <h1 className="font-black uppercase tracking-tight text-sm">{activeLabel}</h1>
        </header>
        <main className="flex-1 p-4 md:p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
