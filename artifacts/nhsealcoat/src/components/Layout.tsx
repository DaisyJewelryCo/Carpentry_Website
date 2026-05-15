import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { useBrand } from "@/contexts/BrandContext";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const brand = useBrand();

  const navLinks = [
    { href: "/services", label: "Services" },
    { href: "/gallery", label: "Gallery" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between max-w-6xl mx-auto px-4">
        <Link href="/site" className="flex items-center gap-2 font-black text-xl tracking-tight uppercase">
          <div className="w-8 h-8 bg-secondary rounded-sm flex items-center justify-center text-secondary-foreground text-xs font-black">
            {brand.logoInitials}
          </div>
          <span>{brand.brandName}</span>
        </Link>

        <nav className="hidden md:flex gap-6 text-sm font-semibold">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`uppercase tracking-wide hover:text-secondary transition-colors ${location.startsWith(link.href) ? "text-secondary" : "text-foreground"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a href={brand.phoneHref} className="flex items-center gap-1.5 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors">
            <Phone size={14} />
            {brand.phone}
          </a>
          <Link
            href="/quote"
            data-testid="button-get-quote"
            className="inline-flex h-9 px-5 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-bold uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm"
          >
            Get Quote
          </Link>
        </div>

        <button
          className="md:hidden p-2"
          onClick={() => setOpen(!open)}
          data-testid="button-mobile-menu"
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block text-sm font-semibold uppercase tracking-wide py-2 hover:text-secondary transition-colors"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/quote"
            className="block w-full text-center h-10 leading-10 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm text-sm"
            onClick={() => setOpen(false)}
          >
            Get Quote
          </Link>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const brand = useBrand();

  return (
    <footer className="bg-primary text-primary-foreground py-12 border-t border-primary/20">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-black text-xl tracking-tight uppercase">
              <div className="w-8 h-8 bg-secondary rounded-sm flex items-center justify-center text-secondary-foreground text-xs font-black">
                {brand.logoInitials}
              </div>
              {brand.brandName}
            </div>
            <p className="text-primary-foreground/60 text-sm leading-relaxed">
              {brand.tagline}
            </p>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-wider mb-4 text-sm">Services</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60">
              {brand.services.map((svc) => (
                <li key={svc.name}>
                  <Link href={svc.href} className="hover:text-primary-foreground transition-colors">
                    {svc.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/services" className="hover:text-primary-foreground transition-colors">
                  All Services
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-wider mb-4 text-sm">Service Area</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60">
              {brand.serviceAreaCities.slice(0, 3).map((city) => (
                <li key={city.name}>
                  {city.href ? (
                    <Link href={city.href} className="hover:text-primary-foreground transition-colors">
                      {city.name}, {brand.state}
                    </Link>
                  ) : (
                    <span>{city.name}, {brand.state}</span>
                  )}
                </li>
              ))}
              {brand.serviceAreaCities.length > 3 && (
                <li>
                  <span>
                    {brand.serviceAreaCities.slice(3, 5).map((c) => c.name).join(", ")} +more
                  </span>
                </li>
              )}
            </ul>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-wider mb-4 text-sm">Contact</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60">
              <li>
                <a href={brand.phoneHref} className="hover:text-primary-foreground transition-colors">
                  {brand.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${brand.email}`} className="hover:text-primary-foreground transition-colors">
                  {brand.email}
                </a>
              </li>
              <li>{brand.address}</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-primary-foreground/10 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-primary-foreground/40">
          <p>&copy; {new Date().getFullYear()} {brand.brandName}. All rights reserved.</p>
          <Link href="/staff-entry" className="hover:text-primary-foreground transition-colors">Staff Login</Link>
        </div>
      </div>
    </footer>
  );
}

export function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
