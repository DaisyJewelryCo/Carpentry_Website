import type React from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import brand from "@/lib/brand";

// Staff entry
import StaffEntry from "@/pages/StaffEntry";

// Public pages — home templates
import HomeTemplate1 from "@/pages/Home";
import HomeTemplate2 from "@/pages/HomeTemplate2";
import HomeTemplate3 from "@/pages/HomeTemplate3";
import Preview from "@/pages/Preview";

import Services from "@/pages/Services";
import ServiceDetail from "@/pages/ServiceDetail";
import About from "@/pages/About";
import Gallery from "@/pages/Gallery";
import Contact from "@/pages/Contact";
import Quote from "@/pages/Quote";
import Book from "@/pages/Book";
import CityPage from "@/pages/CityPage";

// Dashboard pages
import Overview from "@/pages/dashboard/Overview";
import Leads from "@/pages/dashboard/Leads";
import Quotes from "@/pages/dashboard/Quotes";
import Appointments from "@/pages/dashboard/Appointments";
import Jobs from "@/pages/dashboard/Jobs";
import Chat from "@/pages/dashboard/Chat";
import Employees from "@/pages/dashboard/Employees";
import TimeClock from "@/pages/dashboard/TimeClock";
import AssignmentBoard from "@/pages/dashboard/AssignmentBoard";
import Equipment from "@/pages/dashboard/Equipment";

// Employee portal pages
import PortalDashboard from "@/pages/portal/PortalDashboard";
import PortalMyJobs from "@/pages/portal/PortalMyJobs";
import PortalMyHours from "@/pages/portal/PortalMyHours";

const HomeComponent = brand.template === 2 ? HomeTemplate2 : HomeTemplate1;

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

const DemoClassic = () => <div style={T1_THEME}><HomeTemplate1 /></div>;
const DemoModern  = () => <div style={T2_THEME}><HomeTemplate2 /></div>;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      {/* Staff entry */}
      <Route path="/staff-entry" component={StaffEntry} />

      {/* Template showcase — main splash */}
      <Route path="/" component={Preview} />

      {/* Live site home */}
      <Route path="/site" component={HomeComponent} />
      <Route path="/demo-classic" component={DemoClassic} />
      <Route path="/demo-modern" component={DemoModern} />
      <Route path="/services" component={Services} />
      <Route path="/services/:slug" component={ServiceDetail} />
      <Route path="/about" component={About} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/contact" component={Contact} />
      <Route path="/quote" component={Quote} />
      <Route path="/book" component={Book} />
      <Route path="/cities/:city" component={CityPage} />

      {/* Staff Dashboard */}
      <Route path="/dashboard" component={Overview} />
      <Route path="/dashboard/leads" component={Leads} />
      <Route path="/dashboard/quotes" component={Quotes} />
      <Route path="/dashboard/appointments" component={Appointments} />
      <Route path="/dashboard/jobs" component={Jobs} />
      <Route path="/dashboard/chat" component={Chat} />
      <Route path="/dashboard/employees" component={Employees} />
      <Route path="/dashboard/time-clock" component={TimeClock} />
      <Route path="/dashboard/assignments" component={AssignmentBoard} />
      <Route path="/dashboard/equipment" component={Equipment} />

      {/* Employee Portal */}
      <Route path="/portal" component={PortalDashboard} />
      <Route path="/portal/dashboard" component={PortalDashboard} />
      <Route path="/portal/my-jobs" component={PortalMyJobs} />
      <Route path="/portal/my-hours" component={PortalMyHours} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
