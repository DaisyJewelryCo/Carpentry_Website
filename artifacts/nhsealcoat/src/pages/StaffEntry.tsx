import { Link } from "wouter";
import { LayoutDashboard, HardHat, ChevronRight } from "lucide-react";

export default function StaffEntry() {
  return (
    <div className="min-h-screen bg-primary flex flex-col items-center justify-center px-4">
      <div className="flex items-center gap-2 font-black text-2xl text-primary-foreground tracking-tight uppercase mb-3">
        <div className="w-10 h-10 bg-secondary rounded-sm flex items-center justify-center text-secondary-foreground text-sm font-black">
          NH
        </div>
        Sealcoat
      </div>
      <p className="text-primary-foreground/50 text-sm mb-10 uppercase tracking-widest font-semibold">
        Ameriseal — Est. 1988
      </p>

      <div className="w-full max-w-sm space-y-3">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-primary-foreground/40 mb-5">
          Select your portal
        </p>

        <Link
          href="/dashboard"
          className="group flex items-center justify-between w-full p-5 bg-card border border-border rounded-md hover:border-secondary transition-colors"
          data-testid="link-manager-portal"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-secondary/10 rounded-sm flex items-center justify-center">
              <LayoutDashboard size={20} className="text-secondary" />
            </div>
            <div>
              <div className="font-black text-sm text-foreground">Manager Portal</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Dashboard, leads, jobs, scheduling
              </div>
            </div>
          </div>
          <ChevronRight size={16} className="text-muted-foreground group-hover:text-secondary transition-colors" />
        </Link>

        <Link
          href="/portal"
          className="group flex items-center justify-between w-full p-5 bg-card border border-border rounded-md hover:border-secondary transition-colors"
          data-testid="link-crew-portal"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-primary-foreground/5 rounded-sm flex items-center justify-center">
              <HardHat size={20} className="text-primary-foreground/70" />
            </div>
            <div>
              <div className="font-black text-sm text-foreground">Crew Portal</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Clock in/out, my jobs, my hours
              </div>
            </div>
          </div>
          <ChevronRight size={16} className="text-muted-foreground group-hover:text-secondary transition-colors" />
        </Link>
      </div>

      <Link href="/" className="mt-10 text-xs text-primary-foreground/30 hover:text-primary-foreground/60 transition-colors">
        ← Back to website
      </Link>
    </div>
  );
}
