import { useState } from "react";
import { Link } from "wouter";
import { PageLayout } from "@/components/Layout";
import { ArrowRight, Star, CheckCircle, Phone, Mail, MapPin } from "lucide-react";
import { useBrand } from "@/contexts/BrandContext";
import { useCreateLead } from "@workspace/api-client-react";

const galleryImages = [
  { src: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=480&h=320&fit=crop&auto=format", label: "Custom Cabinetry" },
  { src: "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=480&h=320&fit=crop&auto=format", label: "Hardwood Flooring" },
  { src: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=480&h=320&fit=crop&auto=format", label: "Built-In Storage" },
];

export default function Home() {
  const brand = useBrand();
  const createLead = useCreateLead();
  const [form, setForm] = useState({ name: "", phone: "", email: "", service: brand.services[0]?.name ?? "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createLead.mutate(
      { data: { name: form.name, phone: form.phone, email: form.email, serviceInterest: form.service, notes: form.message, source: "home-form", city: "" } },
      { onSuccess: () => setSubmitted(true) }
    );
  };

  return (
    <PageLayout>
      {/* ── HERO ── */}
      <section className="bg-primary text-primary-foreground py-24 md:py-36 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-secondary/20 border border-secondary/30 rounded-sm px-3 py-1 text-xs font-bold uppercase tracking-widest text-secondary mb-6">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              {brand.heroBadge}
            </div>
            <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tight leading-none mb-6">
              {brand.heroHeadline}<br />
              <span className="text-secondary">{brand.heroHeadlineAccent}</span>
            </h1>
            <p className="text-primary-foreground/70 text-lg leading-relaxed mb-8 max-w-lg">
              {brand.heroSubhead}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/quote" className="inline-flex h-12 px-8 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-black uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm" data-testid="button-hero-quote">
                Get Instant Quote <ArrowRight size={14} className="ml-2" />
              </Link>
              <a href={brand.phoneHref} className="inline-flex h-12 px-8 items-center justify-center rounded-sm border-2 border-primary-foreground/25 text-primary-foreground font-black uppercase tracking-wide hover:bg-primary-foreground/10 transition-colors text-sm">
                <Phone size={14} className="mr-2" /> {brand.phone}
              </a>
            </div>
          </div>
          {/* Trust badges */}
          <div className="mt-16 pt-10 border-t border-primary-foreground/10 grid grid-cols-2 md:grid-cols-4 gap-6">
            {brand.stats.map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                <CheckCircle size={18} className="text-secondary flex-shrink-0" />
                <div>
                  <div className="font-black text-lg text-primary-foreground">{s.value}</div>
                  <div className="text-xs text-primary-foreground/50 uppercase tracking-wide">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section className="py-20 px-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-2">What We Do</div>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Our Core Services</h2>
            </div>
            <Link href="/services" className="text-sm font-bold uppercase tracking-wide text-muted-foreground hover:text-secondary transition-colors flex items-center gap-1" data-testid="link-all-services">
              All Services <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {brand.services.map((svc, i) => (
              <div key={svc.name} className="group border border-border rounded-sm p-7 hover:shadow-md transition-all hover:-translate-y-0.5 duration-200 bg-card" data-testid={`card-service-${svc.name.toLowerCase().replace(/ /g, "-")}`}>
                <div className="text-5xl font-black text-primary/5 mb-4 leading-none select-none">{String(i + 1).padStart(2, "0")}</div>
                <h3 className="font-black text-lg uppercase tracking-tight mb-3">{svc.name}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">{svc.desc}</p>
                <Link href={svc.href} className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-secondary group-hover:gap-3 transition-all">
                  Learn More <ArrowRight size={12} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── GALLERY PREVIEW ── */}
      <section className="py-20 px-4 bg-muted/40 border-y border-border">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-2">Recent Work</div>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Projects We're Proud Of</h2>
            </div>
            <Link href="/gallery" className="text-sm font-bold uppercase tracking-wide text-muted-foreground hover:text-secondary transition-colors flex items-center gap-1">
              Full Gallery <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {galleryImages.map((img, i) => (
              <div key={i} className="relative rounded-sm overflow-hidden group h-56">
                <img src={img.src} alt={img.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                <div className="absolute inset-0 bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <span className="text-primary-foreground font-black text-sm uppercase tracking-wide">{img.label}</span>
                </div>
                <div className="absolute bottom-3 left-3 opacity-100 group-hover:opacity-0 transition-opacity">
                  <span className="inline-flex h-6 px-3 items-center bg-secondary text-secondary-foreground text-xs font-bold uppercase tracking-wide rounded-sm">
                    {img.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-20 px-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-2">Testimonials</div>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">What Our Customers Say</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {brand.reviews.map((r, i) => (
              <div key={i} className="border border-border rounded-sm p-6 bg-card" data-testid={`card-review-${i}`}>
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, j) => <Star key={j} size={14} className="text-secondary fill-secondary" />)}
                </div>
                <p className="text-sm text-muted-foreground italic leading-relaxed mb-5">"{r.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-black text-sm flex-shrink-0">
                    {r.name[0]}
                  </div>
                  <div>
                    <div className="font-black text-sm uppercase tracking-tight">{r.name}</div>
                    <div className="text-xs text-muted-foreground">{r.city}, {brand.state}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT FORM ── */}
      <section className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-3">Free Estimate</div>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-5">
              Get a Quote.<br />No Obligation.
            </h2>
            <p className="text-primary-foreground/60 leading-relaxed mb-8">
              Tell us about your project and we'll get back to you within 24 hours with a price and available start dates.
            </p>
            <div className="space-y-4 text-sm text-primary-foreground/70">
              <div className="flex items-center gap-3">
                <Phone size={16} className="text-secondary flex-shrink-0" />
                <a href={brand.phoneHref} className="hover:text-primary-foreground transition-colors">{brand.phone}</a>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={16} className="text-secondary flex-shrink-0" />
                <a href={`mailto:${brand.email}`} className="hover:text-primary-foreground transition-colors">{brand.email}</a>
              </div>
              <div className="flex items-center gap-3">
                <MapPin size={16} className="text-secondary flex-shrink-0" />
                <span>{brand.address}</span>
              </div>
            </div>
          </div>

          <div className="bg-primary-foreground/5 border border-primary-foreground/10 rounded-sm p-6">
            {submitted ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle size={40} className="text-secondary mx-auto" />
                <div className="font-black text-xl uppercase tracking-tight">Message Sent!</div>
                <p className="text-primary-foreground/60 text-sm">We'll be in touch within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide mb-1.5 text-primary-foreground/70">Name *</label>
                    <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full h-10 px-3 rounded-sm border border-primary-foreground/20 bg-primary-foreground/5 text-primary-foreground text-sm placeholder-primary-foreground/30 focus:outline-none focus:border-secondary"
                      placeholder="Full name" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide mb-1.5 text-primary-foreground/70">Phone *</label>
                    <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full h-10 px-3 rounded-sm border border-primary-foreground/20 bg-primary-foreground/5 text-primary-foreground text-sm placeholder-primary-foreground/30 focus:outline-none focus:border-secondary"
                      placeholder={brand.phone} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5 text-primary-foreground/70">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full h-10 px-3 rounded-sm border border-primary-foreground/20 bg-primary-foreground/5 text-primary-foreground text-sm placeholder-primary-foreground/30 focus:outline-none focus:border-secondary"
                    placeholder="you@example.com" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5 text-primary-foreground/70">Service *</label>
                  <select required value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}
                    className="w-full h-10 px-3 rounded-sm border border-primary-foreground/20 bg-primary-foreground/5 text-primary-foreground text-sm focus:outline-none focus:border-secondary">
                    {brand.services.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5 text-primary-foreground/70">Tell us about your project</label>
                  <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-3 py-2 rounded-sm border border-primary-foreground/20 bg-primary-foreground/5 text-primary-foreground text-sm placeholder-primary-foreground/30 focus:outline-none focus:border-secondary resize-none"
                    placeholder="Room size, materials, timeline..." />
                </div>
                <button type="submit" disabled={createLead.isPending}
                  className="w-full h-11 bg-secondary text-secondary-foreground font-black uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm disabled:opacity-60">
                  {createLead.isPending ? "Sending..." : "Request Free Quote"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
