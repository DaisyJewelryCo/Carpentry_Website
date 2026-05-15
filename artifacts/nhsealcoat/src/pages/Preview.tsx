import { useState, useEffect } from "react";
import HomeTemplate1 from "@/pages/Home";
import HomeTemplate2 from "@/pages/HomeTemplate2";
import HomeTemplate3 from "@/pages/HomeTemplate3";
import {
  LayoutTemplate, CheckCircle, Zap, Users, BarChart2, Calendar, MessageSquare,
  Wrench, Globe, ArrowRight, ChevronDown, LayoutDashboard, HardHat,
  KeyRound, Eye, EyeOff, Loader2, CreditCard,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useListEmployees, useCreateEmployee } from "@workspace/api-client-react";

// ── Color themes per template ────────────────────────────────────────────────
const T1_THEME: React.CSSProperties = {
  "--primary": "25 30% 18%",
  "--secondary": "32 85% 48%",
  "--color-primary": "hsl(25 30% 18%)",
  "--color-primary-foreground": "hsl(0 0% 98%)",
  "--color-secondary": "hsl(32 85% 48%)",
  "--color-secondary-foreground": "hsl(0 0% 98%)",
  "--ring": "32 85% 48%",
  "--color-ring": "hsl(32 85% 48%)",
} as React.CSSProperties;

const T2_THEME: React.CSSProperties = {
  "--primary": "215 40% 12%",
  "--secondary": "171 72% 36%",
  "--color-primary": "hsl(215 40% 12%)",
  "--color-primary-foreground": "hsl(0 0% 98%)",
  "--color-secondary": "hsl(171 72% 36%)",
  "--color-secondary-foreground": "hsl(0 0% 98%)",
  "--ring": "171 72% 36%",
  "--color-ring": "hsl(171 72% 36%)",
} as React.CSSProperties;

// ── Demo employees ────────────────────────────────────────────────────────────
const DEMO_EMPLOYEES = [
  { name: "Marcus Rivera",  phone: "(503) 555-0201", email: "marcus@timberandcraft.com", skills: "Hardwood Flooring, Trim Carpentry", pin: "1111", hourlyRate: 28 },
  { name: "Jordan Lee",     phone: "(503) 555-0202", email: "jordan@timberandcraft.com", skills: "Custom Cabinetry, Built-Ins",       pin: "2222", hourlyRate: 26 },
  { name: "Sam Okonkwo",   phone: "(503) 555-0203", email: "sam@timberandcraft.com",    skills: "Deck Refinishing, Exterior Trim",   pin: "3333", hourlyRate: 25 },
];

const templates = [
  { id: 1 as const, label: "Template 1", desc: "Classic · warm brown", theme: T1_THEME },
  { id: 2 as const, label: "Template 2", desc: "Modern · navy & teal",  theme: T2_THEME },
];

const features = [
  { icon: Globe,         title: "2 Distinct Layouts",              desc: "Classic hero or modern split — each with its own color scheme, ready to swap per customer." },
  { icon: Zap,           title: "One-File Branding",               desc: "Name, logo, colors, phone, email, service area — all in a single config. Swap customers in minutes." },
  { icon: BarChart2,     title: "Manager Dashboard",               desc: "Full back-office: leads, quotes, appointments, jobs, and revenue tracking built in." },
  { icon: Users,         title: "Employee Portal",                 desc: "Mobile-optimized crew portal for clock-in/out, assigned jobs, and personal hours." },
  { icon: Calendar,      title: "Scheduling & Assignments",        desc: "Drag-and-drop job scheduling with crew assignment and equipment tracking." },
  { icon: MessageSquare, title: "Internal Team Chat",              desc: "Built-in messaging between managers and field crews — no third-party apps needed." },
  { icon: Wrench,        title: "Quote & Booking Tools",           desc: "Instant online quote calculator and booking form on every customer-facing site." },
  { icon: CheckCircle,   title: "Role-Based Access",               desc: "Managers see everything. Crew members see only their jobs and hours. Secure by default." },
];

const steps = [
  { n: "01", title: "Pick a Template",    desc: "Classic or Modern — each ships with its own color palette and layout structure." },
  { n: "02", title: "Fill In the Config", desc: "Edit one file: brand name, logo, colors, phone, email, service area, and copy. Done." },
  { n: "03", title: "Go Live",            desc: "Deploy and hand over the keys. Staff portal, crew app, and full back-office included." },
];

// ── Crew Manager Demo ─────────────────────────────────────────────────────────
function CrewManagerDemo() {
  const [, navigate] = useLocation();
  const [showPass, setShowPass] = useState(false);
  const [seedStatus, setSeedStatus] = useState<"idle" | "seeding" | "done" | "error">("idle");

  const { data: employees = [], refetch } = useListEmployees(
    { status: "active" },
    { query: { queryKey: ["listEmployees", "demo-panel"] } }
  );
  const createEmployee = useCreateEmployee();

  useEffect(() => {
    const existing = (employees as Array<{ name: string }>).map((e) => e.name);
    const missing = DEMO_EMPLOYEES.filter((d) => !existing.includes(d.name));
    if (missing.length === 0) { setSeedStatus("done"); return; }
    setSeedStatus("seeding");
    Promise.all(missing.map((emp) =>
      createEmployee.mutateAsync({ data: { ...emp, role: "worker", status: "active" } })
    ))
      .then(() => { setSeedStatus("done"); refetch(); })
      .catch(() => setSeedStatus("error"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employees.length]);

  const demoEmployees = (employees as Array<{ id: number; name: string; pin: string; skills?: string }>)
    .filter((e) => DEMO_EMPLOYEES.some((d) => d.name === e.name));

  const loginAsManager = () => {
    localStorage.setItem("staff_authed", "true");
    navigate("/dashboard");
  };
  const loginAsCrew = (emp: { id: number; name: string }) => {
    localStorage.setItem("portal_authed", "true");
    localStorage.setItem("portal_employee_id", String(emp.id));
    localStorage.setItem("portal_employee_name", emp.name);
    navigate("/portal/dashboard");
  };

  return (
    <div className="bg-background border-t-4 border-secondary px-4 py-16">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
            Live Demo — Click to Enter
          </div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-3">Explore the Back-Office</h2>
          <p className="text-muted-foreground text-sm max-w-xl mx-auto leading-relaxed">
            Every deployment ships with a full manager dashboard and a mobile crew portal. Click any card below to enter the live demo — no account needed.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Manager */}
          <div className="border-2 border-primary rounded-sm overflow-hidden">
            <div className="bg-primary text-primary-foreground px-6 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary rounded-sm flex items-center justify-center flex-shrink-0">
                <LayoutDashboard size={18} className="text-secondary-foreground" />
              </div>
              <div>
                <div className="font-black text-base uppercase tracking-tight">Manager Portal</div>
                <div className="text-xs text-primary-foreground/60">Dashboard · Leads · Jobs · Scheduling · Team</div>
              </div>
            </div>
            <div className="p-6 space-y-4 bg-card">
              <div className="space-y-2 text-sm">
                {["Leads & quote pipeline", "Job scheduling & crew assignment", "Time clock & payroll tracking", "Equipment management", "Internal team chat"].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle size={13} className="text-secondary flex-shrink-0" /> {f}
                  </div>
                ))}
              </div>
              <div className="border border-border rounded-sm p-4 bg-background space-y-3">
                <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Demo Login</div>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="text-xs text-muted-foreground mb-1">Password</div>
                    <div className="font-mono font-black text-lg tracking-widest">{showPass ? "password123" : "············"}</div>
                  </div>
                  <button onClick={() => setShowPass(!showPass)} className="p-2 rounded-sm border border-border hover:bg-muted transition-colors">
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              <button onClick={loginAsManager} className="w-full h-11 bg-primary text-primary-foreground font-black uppercase tracking-wide rounded-sm hover:bg-primary/90 transition-colors text-sm flex items-center justify-center gap-2" data-testid="button-demo-manager">
                <KeyRound size={14} /> Enter Manager Demo
              </button>
            </div>
          </div>
          {/* Crew */}
          <div className="border-2 border-secondary rounded-sm overflow-hidden">
            <div className="bg-secondary text-secondary-foreground px-6 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary-foreground/10 rounded-sm flex items-center justify-center flex-shrink-0">
                <HardHat size={18} className="text-secondary-foreground" />
              </div>
              <div>
                <div className="font-black text-base uppercase tracking-tight">Crew Portal</div>
                <div className="text-xs text-secondary-foreground/60">Clock in/out · My jobs · My hours</div>
              </div>
            </div>
            <div className="p-6 space-y-4 bg-card">
              <div className="space-y-2 text-sm">
                {["View assigned jobs for today", "Clock in and out by PIN", "Review personal hours & earnings", "See job site address & details"].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle size={13} className="text-secondary flex-shrink-0" /> {f}
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground flex items-center gap-2">
                  Demo Employees
                  {seedStatus === "seeding" && <Loader2 size={12} className="animate-spin text-secondary" />}
                  {seedStatus === "done" && <span className="text-secondary">✓ Ready</span>}
                </div>
                {demoEmployees.map((emp) => {
                  const meta = DEMO_EMPLOYEES.find((d) => d.name === emp.name);
                  return (
                    <div key={emp.id} className="flex items-center gap-3 border border-border rounded-sm p-3 bg-background hover:border-secondary transition-colors">
                      <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-black text-sm flex-shrink-0">{emp.name[0]}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm truncate">{emp.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{meta?.skills}</div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="text-right">
                          <div className="text-[10px] text-muted-foreground uppercase tracking-wide">PIN</div>
                          <div className="font-mono font-black text-base tracking-widest">{emp.pin}</div>
                        </div>
                        <button onClick={() => loginAsCrew(emp)} className="h-8 px-3 bg-secondary text-secondary-foreground rounded-sm text-xs font-black uppercase tracking-wide hover:bg-secondary/90 transition-colors flex items-center gap-1" data-testid={`button-crew-login-${emp.name.toLowerCase().replace(" ", "-")}`}>
                          Enter <ArrowRight size={10} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="border border-border rounded-sm p-5 bg-card flex flex-col md:flex-row items-center gap-4 text-sm text-muted-foreground">
          <KeyRound size={18} className="text-secondary flex-shrink-0" />
          <p className="leading-relaxed text-center md:text-left">
            This is a fully live demo environment. Data you enter persists across sessions. To reset, clear browser local storage or log out from inside each portal.
          </p>
          <Link href="/staff-entry" className="flex-shrink-0 inline-flex h-9 px-5 items-center justify-center rounded-sm border border-border font-bold text-xs uppercase tracking-wide hover:border-primary hover:text-foreground transition-colors whitespace-nowrap">
            Staff Entry Page
          </Link>
        </div>
      </div>
    </div>
  );
}

// ── Sales Page ────────────────────────────────────────────────────────────────
export default function SalesPage() {
  const [activeTab, setActiveTab] = useState<1 | 2 | "portal" | "subscriptions">(1);
  const activeTheme = activeTab === 2 ? T2_THEME : T1_THEME;

  return (
    <div className="bg-background text-foreground font-sans">

      {/* NAV */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-xl tracking-tight uppercase">
            <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center">
              <LayoutTemplate size={16} className="text-primary-foreground" />
            </div>
            <span>ContractorSite</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#features" className="hidden md:block text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wide">Features</a>
            <a href="#templates" className="hidden md:block text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wide">Templates</a>
            <Link href="/site" className="inline-flex h-9 px-5 items-center justify-center rounded-sm bg-primary text-primary-foreground font-bold uppercase tracking-wide hover:bg-primary/90 transition-colors text-sm">View Demo</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative overflow-hidden pt-24 pb-32 px-4">
        <div className="absolute inset-0 bg-primary/2 -z-10" />
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center rounded-full border border-border bg-card px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Turnkey websites for contracting businesses
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight uppercase leading-[1.0]">
            A Full Website.<br /><span className="text-primary/50">Zero Build Time.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            Two polished front-page templates, a complete staff back-office, and a mobile crew portal — all driven by a single branding config. Sell it, deploy it, done.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <a href="#features" className="inline-flex h-12 items-center justify-center rounded-sm bg-primary text-primary-foreground px-8 font-black uppercase tracking-wide hover:bg-primary/90 transition-colors text-sm">
              What's Included <ChevronDown size={14} className="ml-2" />
            </a>
            <a href="#templates" className="inline-flex h-12 items-center justify-center rounded-sm border-2 border-primary text-primary px-8 font-black uppercase tracking-wide hover:bg-primary hover:text-primary-foreground transition-colors text-sm">
              See Templates
            </a>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-10 border-y border-border bg-card">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: "2", label: "Front-Page Templates" },
              { value: "1", label: "Config File to Brand" },
              { value: "10+", label: "Back-Office Modules" },
              { value: "∞", label: "Customer Deployments" },
            ].map((s) => (
              <div key={s.label} className="space-y-1">
                <div className="text-3xl font-black text-primary">{s.value}</div>
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT'S INCLUDED */}
      <section id="features" className="py-24 px-4 max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <div className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">What's Included</div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Everything a Contracting Business Needs</h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto text-sm leading-relaxed">
            Not just a homepage. Every deployment ships with a full back-office, an employee portal, and lead-to-job tracking — ready on day one.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f) => (
            <div key={f.title} className="border border-border rounded-sm p-5 hover:border-primary/30 transition-colors group">
              <div className="w-10 h-10 bg-primary/5 rounded-sm flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                <f.icon size={18} className="text-primary" />
              </div>
              <h3 className="font-black text-sm uppercase tracking-tight mb-1.5">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 px-4 bg-card border-y border-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">How It Works</div>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Launch a Customer Site in Three Steps</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-0">
            {steps.map((s) => (
              <div key={s.n} className="flex flex-col items-center text-center p-6">
                <div className="w-16 h-16 rounded-sm bg-primary text-primary-foreground flex items-center justify-center font-black text-xl mb-5 border-4 border-card">{s.n}</div>
                <h3 className="font-black uppercase tracking-tight mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TAB BAR */}
      <section id="templates" className="bg-primary text-primary-foreground py-16 px-4">
        <div className="max-w-5xl mx-auto mb-8 text-center">
          <div className="inline-flex items-center rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">Live Demos</div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-4">See It All in Action</h2>
          <p className="text-primary-foreground/60 max-w-xl mx-auto text-sm leading-relaxed">
            Toggle between the two templates — each has its own color scheme. Or explore the full back-office and pricing in the other tabs.
          </p>
        </div>
        <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-3">
          {/* Template tabs */}
          {templates.map((t) => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`inline-flex flex-col items-center px-5 py-3 rounded-sm text-sm font-black uppercase tracking-wide transition-all ${activeTab === t.id ? "bg-secondary text-secondary-foreground" : "bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"}`}>
              <span>{t.label}</span>
              <span className={`font-normal normal-case tracking-normal text-[11px] mt-0.5 ${activeTab === t.id ? "text-secondary-foreground/70" : "text-primary-foreground/50"}`}>{t.desc}</span>
            </button>
          ))}
          {/* Crew Manager Demo tab */}
          <button onClick={() => setActiveTab("portal")}
            className={`inline-flex flex-col items-center px-5 py-3 rounded-sm text-sm font-black uppercase tracking-wide transition-all border-2 ${activeTab === "portal" ? "bg-secondary border-secondary text-secondary-foreground" : "border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:border-primary-foreground/50 bg-transparent"}`}
            data-testid="button-crew-manager-demo-tab">
            <span className="flex items-center gap-1.5"><HardHat size={14} />Crew Manager Demo</span>
            <span className={`font-normal normal-case tracking-normal text-[11px] mt-0.5 ${activeTab === "portal" ? "text-secondary-foreground/70" : "text-primary-foreground/50"}`}>Dashboard + crew portal</span>
          </button>
          {/* Subscriptions tab */}
          <button onClick={() => setActiveTab("subscriptions")}
            className={`inline-flex flex-col items-center px-5 py-3 rounded-sm text-sm font-black uppercase tracking-wide transition-all border-2 ${activeTab === "subscriptions" ? "bg-secondary border-secondary text-secondary-foreground" : "border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:border-primary-foreground/50 bg-transparent"}`}
            data-testid="button-subscriptions-tab">
            <span className="flex items-center gap-1.5"><CreditCard size={14} />Subscriptions</span>
            <span className={`font-normal normal-case tracking-normal text-[11px] mt-0.5 ${activeTab === "subscriptions" ? "text-secondary-foreground/70" : "text-primary-foreground/50"}`}>Plans &amp; pricing</span>
          </button>
        </div>
      </section>

      {/* ACTIVE PANEL */}
      {activeTab === "portal" ? (
        <CrewManagerDemo />
      ) : activeTab === "subscriptions" ? (
        <div className="border-t-4 border-secondary">
          <HomeTemplate3 />
        </div>
      ) : (
        <div className="border-t-4 border-secondary" style={activeTheme}>
          {activeTab === 2 ? <HomeTemplate2 /> : <HomeTemplate1 />}
        </div>
      )}

      {/* CTA */}
      <section className="py-24 px-4 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">Ready to Deploy Your First Customer?</h2>
          <p className="text-primary-foreground/60 text-lg mb-10 leading-relaxed">
            Edit one config file, set the template, and launch. Your customer gets a professional website, a staff portal, and a crew app — all on day one.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/site" className="inline-flex h-14 px-12 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-black uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm">
              View Live Demo <ArrowRight size={16} className="ml-2" />
            </Link>
            <a href="#templates" className="inline-flex h-14 px-12 items-center justify-center rounded-sm border-2 border-primary-foreground/30 text-primary-foreground font-black uppercase tracking-wide hover:bg-primary-foreground/10 transition-colors text-sm">
              Browse Templates
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 border-t border-border px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-black uppercase tracking-tight text-foreground">
            <div className="w-6 h-6 bg-primary rounded-sm flex items-center justify-center">
              <LayoutTemplate size={12} className="text-primary-foreground" />
            </div>
            ContractorSite
          </div>
          <p className="text-xs">&copy; {new Date().getFullYear()} ContractorSite. A turnkey website product for contracting businesses.</p>
          <Link href="/staff-entry" className="text-xs hover:text-foreground transition-colors">Staff Login</Link>
        </div>
      </footer>
    </div>
  );
}
