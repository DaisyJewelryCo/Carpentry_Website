import { useState } from "react";
import { Link } from "wouter";
import { PageLayout } from "@/components/Layout";
import { ArrowRight, X, CheckCircle, Hammer, Layers, Paintbrush } from "lucide-react";
import { useBrand } from "@/contexts/BrandContext";
import { useCreateLead } from "@workspace/api-client-react";

const processSteps = [
  { n: "01", title: "Free Consultation", desc: "We come to you, assess your space, take measurements, and discuss materials. No charge, no pressure." },
  { n: "02", title: "Detailed Proposal", desc: "You receive a written quote broken down by labor and materials within 48 hours of the site visit." },
  { n: "03", title: "Scheduled Start", desc: "We confirm your start date, order materials to spec, and show up on time — every time." },
  { n: "04", title: "Built & Delivered", desc: "Our own crew does the work. You get a walkthrough before we collect a single dollar." },
];

const serviceIcons = [Hammer, Layers, Paintbrush];

const benefits = [
  "Licensed journeyman carpenters on every job",
  "Written quotes — no surprise invoices",
  "10-year craftsmanship warranty",
  "No subcontractors, ever",
];

export default function HomeTemplate2() {
  const brand = useBrand();
  const createLead = useCreateLead();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", service: brand.services[0]?.name ?? "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createLead.mutate(
      { data: { name: form.name, phone: form.phone, email: form.email, serviceInterest: form.service, source: "modal-form", city: "" } },
      { onSuccess: () => setSubmitted(true) }
    );
  };

  return (
    <PageLayout>

      {/* ── SPLIT HERO ── */}
      <section className="grid md:grid-cols-2 min-h-[88vh]">
        {/* Left — dark content panel */}
        <div className="bg-primary text-primary-foreground flex flex-col justify-center px-8 md:px-14 py-20 order-2 md:order-1">
          <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-6">{brand.heroBadge}</div>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight leading-[1.0] mb-6">
            {brand.heroHeadline}<br />
            <em className="not-italic text-secondary">{brand.heroHeadlineAccent}</em>
          </h1>
          <ul className="space-y-3 mb-8">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-3 text-sm text-primary-foreground/80">
                <CheckCircle size={15} className="text-secondary flex-shrink-0" />
                {b}
              </li>
            ))}
          </ul>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex h-12 items-center justify-center rounded-sm bg-secondary text-secondary-foreground px-8 font-black uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm"
              data-testid="button-hero-quote"
            >
              Get Free Consultation <ArrowRight size={14} className="ml-2" />
            </button>
            <Link href="/gallery" className="inline-flex h-12 items-center justify-center rounded-sm border-2 border-primary-foreground/20 text-primary-foreground px-8 font-black uppercase tracking-wide hover:bg-primary-foreground/10 transition-colors text-sm"
              data-testid="button-hero-book">
              View Our Work
            </Link>
          </div>
        </div>
        {/* Right — image panel */}
        <div className="relative order-1 md:order-2 min-h-[40vh] md:min-h-0">
          <img
            src="https://images.unsplash.com/photo-1504148455328-c376907d081c?w=900&h=900&fit=crop&auto=format"
            alt="Craftsman carpentry workshop"
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent" />
          {/* Floating stat card */}
          <div className="absolute bottom-6 right-6 bg-background rounded-sm p-4 shadow-lg border border-border max-w-[160px]">
            <div className="text-3xl font-black text-primary mb-0.5">{brand.stats[0].value}</div>
            <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide">{brand.stats[0].label}</div>
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ── */}
      <section className="bg-secondary py-5 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-x-12 gap-y-2">
          {brand.stats.map((s, i) => (
            <div key={s.label} className="flex items-center gap-3">
              {i > 0 && <div className="w-px h-8 bg-secondary-foreground/20 hidden sm:block" />}
              <div className="text-center">
                <div className="font-black text-xl text-secondary-foreground">{s.value}</div>
                <div className="text-xs font-bold text-secondary-foreground/60 uppercase tracking-wider">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── NUMBERED SERVICE CARDS ── */}
      <section className="py-24 px-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-10 items-center mb-16">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-3">Our Services</div>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight">Crafted for Every Corner of Your Home</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              We don't spread ourselves thin across trades. {brand.brandName} specializes exclusively in finish carpentry — which means every carpenter on our team is an expert in what they do.
            </p>
          </div>
          <div className="space-y-5">
            {brand.services.map((svc, idx) => {
              const Icon = serviceIcons[idx % serviceIcons.length];
              return (
                <div key={svc.name} className="group flex flex-col sm:flex-row items-start gap-6 border border-border rounded-sm p-7 hover:border-secondary hover:shadow-md transition-all duration-200 bg-card"
                  data-testid={`card-service-${svc.name.toLowerCase().replace(/ /g, "-")}`}>
                  <div className="flex-shrink-0 flex items-center gap-4">
                    <div className="text-6xl font-black text-primary/8 leading-none select-none w-14">{String(idx + 1).padStart(2, "0")}</div>
                    <div className="w-12 h-12 bg-secondary rounded-sm flex items-center justify-center flex-shrink-0">
                      <Icon size={20} className="text-secondary-foreground" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-xl uppercase tracking-tight mb-2">{svc.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">{svc.desc}</p>
                    <Link href={svc.href} className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-secondary group-hover:gap-2.5 transition-all">
                      Explore This Service <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── VERTICAL PROCESS TIMELINE ── */}
      <section className="py-24 px-4 bg-primary text-primary-foreground">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-3">Our Process</div>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">How Every Project Works</h2>
            <p className="text-primary-foreground/50 mt-3 max-w-md mx-auto text-sm">No surprises. No hand-offs. The same transparent process on every job.</p>
          </div>
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-8 top-6 bottom-6 w-px bg-secondary/30 hidden md:block" />
            <div className="space-y-0">
              {processSteps.map((step, i) => (
                <div key={step.n} className="relative flex gap-8 md:pl-24">
                  {/* Step circle */}
                  <div className="hidden md:flex absolute left-0 w-16 h-16 rounded-sm bg-secondary text-secondary-foreground items-center justify-center font-black text-lg flex-shrink-0 border-4 border-primary z-10">
                    {step.n}
                  </div>
                  <div className={`flex-1 pb-12 ${i === processSteps.length - 1 ? "pb-0" : ""}`}>
                    <div className="md:hidden inline-flex w-10 h-10 rounded-sm bg-secondary text-secondary-foreground items-center justify-center font-black text-sm mb-4">{step.n}</div>
                    <h3 className="font-black text-xl uppercase tracking-tight mb-2 text-primary-foreground">{step.title}</h3>
                    <p className="text-primary-foreground/60 leading-relaxed text-sm max-w-lg">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TEAM ── */}
      <section className="py-24 px-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-3">The Team</div>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">The People Behind the Work</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {brand.team.map((m) => (
              <div key={m.name} className="border border-border rounded-sm overflow-hidden group hover:border-secondary transition-colors bg-card"
                data-testid={`card-team-${m.name.toLowerCase()}`}>
                <div className="h-40 bg-gradient-to-br from-primary/20 to-secondary/10 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-black text-3xl">
                    {m.name[0]}
                  </div>
                </div>
                <div className="p-5">
                  <div className="font-black text-lg uppercase tracking-tight mb-0.5">{m.name}</div>
                  <div className="text-xs text-secondary font-bold uppercase tracking-wide mb-3">{m.role}</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{m.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BAND ── */}
      <section className="py-16 px-4 bg-card border-y border-border">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight mb-2">Ready to Start Your Project?</h2>
            <p className="text-muted-foreground text-sm">Free on-site consultation. Written quote in 48 hours. No obligations.</p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="flex-shrink-0 inline-flex h-12 px-10 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-black uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm"
            data-testid="button-cta-quote"
          >
            Book a Consultation <ArrowRight size={14} className="ml-2" />
          </button>
        </div>
      </section>

      {/* ── MODAL LEAD CAPTURE ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative bg-background rounded-sm shadow-xl w-full max-w-md border border-border z-10">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div>
                <div className="font-black text-lg uppercase tracking-tight">Free Consultation</div>
                <div className="text-xs text-muted-foreground">{brand.brandName} · {brand.phone}</div>
              </div>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-sm hover:bg-muted transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-5">
              {submitted ? (
                <div className="text-center py-8 space-y-3">
                  <CheckCircle size={40} className="text-secondary mx-auto" />
                  <div className="font-black text-xl uppercase tracking-tight">Request Received!</div>
                  <p className="text-muted-foreground text-sm">We'll reach out within one business day to schedule your visit.</p>
                  <button onClick={() => { setModalOpen(false); setSubmitted(false); }} className="text-xs text-muted-foreground hover:text-foreground underline">Close</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Name *</label>
                      <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40"
                        placeholder="Your name" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Phone *</label>
                      <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40"
                        placeholder={brand.phone} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Email</label>
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40"
                      placeholder="you@example.com" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Service of Interest *</label>
                    <select required value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}
                      className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40">
                      {brand.services.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
                    </select>
                  </div>
                  <button type="submit" disabled={createLead.isPending}
                    className="w-full h-11 bg-secondary text-secondary-foreground font-black uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm disabled:opacity-60">
                    {createLead.isPending ? "Sending..." : "Request Consultation"}
                  </button>
                  <p className="text-xs text-muted-foreground text-center">No spam. We'll call to schedule your visit.</p>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
