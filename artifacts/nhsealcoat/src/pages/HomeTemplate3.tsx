import { useState } from "react";
import { Link } from "wouter";
import { CheckCircle, ChevronDown, ChevronUp, ArrowRight, Star, Zap, Globe, Users, BarChart2 } from "lucide-react";
import { useCreateLead } from "@workspace/api-client-react";

const faqs = [
  {
    q: "What's included with every deployment?",
    a: "Every site ships with the public-facing homepage (your choice of Classic or Modern template), a full manager dashboard covering leads, quotes, appointments, jobs, revenue tracking, and team scheduling — plus a mobile-optimized crew portal for field employees.",
  },
  {
    q: "How long does setup take?",
    a: "Branding is one config file: name, logo initials, colors, phone, email, service area, and copy. Most deployments are live within a business day of receiving the customer's info.",
  },
  {
    q: "Can I switch templates after launch?",
    a: "Yes — it's a single line change in the config. Your content, data, and staff portal are completely separate from the front-page template.",
  },
  {
    q: "Do customers get a staff login?",
    a: "Yes. Every deployment includes the staff portal at /staff-entry with role-based access: managers see the full back-office, crew members see only their assigned jobs and hours.",
  },
];

const included = [
  { icon: Globe, label: "Public Website", desc: "Classic or Modern layout" },
  { icon: BarChart2, label: "Manager Dashboard", desc: "Leads, quotes, jobs, revenue" },
  { icon: Users, label: "Crew Portal", desc: "Mobile clock-in & job tracking" },
  { icon: Zap, label: "Instant Branding", desc: "One config file, live in a day" },
];

const tiers = [
  {
    name: "Starter",
    price: "$149/mo",
    desc: "Public website + quote tool + lead capture. Perfect for solo operators.",
    features: ["Classic or Modern template", "Quote calculator", "Lead capture form", "Mobile-friendly design", "SSL + hosting included"],
    cta: "Get Started",
    highlight: false,
  },
  {
    name: "Professional",
    price: "$299/mo",
    desc: "Full back-office + crew portal. Built for teams of 2–15.",
    features: ["Everything in Starter", "Manager dashboard", "Crew mobile portal", "Job scheduling & assignments", "Internal team chat", "Equipment tracking"],
    cta: "Most Popular",
    highlight: true,
  },
];

const trustSignals = [
  "No long-term contracts",
  "Setup in under 24 hours",
  "White-label ready",
  "Unlimited staff accounts",
];

export default function HomeTemplate3() {
  const createLead = useCreateLead();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", company: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createLead.mutate(
      { data: { name: form.name, phone: form.phone, email: form.email, serviceInterest: "website-product", notes: `Company: ${form.company}`, source: "t3-landing", city: "" } },
      { onSuccess: () => setSubmitted(true) }
    );
  };

  return (
    <div className="bg-background text-foreground font-sans min-h-screen">

      {/* ── MINIMAL NAV ── */}
      <nav className="border-b border-border bg-background sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="font-black text-base uppercase tracking-tight">ContractorSite <span className="text-secondary">Pro</span></div>
          <div className="flex items-center gap-4">
            <a href="#pricing" className="hidden sm:block text-xs font-bold uppercase tracking-wide text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
            <a href="#faq" className="hidden sm:block text-xs font-bold uppercase tracking-wide text-muted-foreground hover:text-foreground transition-colors">FAQ</a>
            <a href="#contact" className="inline-flex h-8 px-4 items-center justify-center rounded-sm bg-primary text-primary-foreground font-bold uppercase tracking-wide text-xs hover:bg-primary/90 transition-colors">
              Get Started
            </a>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="py-20 px-4 text-center border-b border-border">
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Turnkey websites · Full back-office · Crew portal
          </div>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight leading-[1.0]">
            Your Business,<br />
            <span className="text-secondary">Professional Online.</span>
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-xl mx-auto">
            A complete website platform for contracting businesses. Pick a template, set your brand, and launch — with a full staff back-office included on day one.
          </p>
          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <a href="#templates" className="inline-flex h-11 px-8 items-center justify-center rounded-sm bg-primary text-primary-foreground font-black uppercase tracking-wide hover:bg-primary/90 transition-colors text-sm">
              Compare Templates <ChevronDown size={14} className="ml-2" />
            </a>
            <a href="#pricing" className="inline-flex h-11 px-8 items-center justify-center rounded-sm border-2 border-border font-black uppercase tracking-wide hover:border-primary transition-colors text-sm">
              View Pricing
            </a>
          </div>
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <section className="py-5 bg-card border-b border-border px-4">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
          {trustSignals.map((t, i) => (
            <div key={t} className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {i > 0 && <span className="w-1 h-1 rounded-full bg-border hidden sm:block" />}
              <CheckCircle size={12} className="text-secondary" />
              {t}
            </div>
          ))}
        </div>
      </section>

      {/* ── TEMPLATE COMPARISON ── */}
      <section id="templates" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-3">Choose Your Layout</div>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-3">Two Templates. One Platform.</h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">Both include the full back-office. The only difference is how your customers see you.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Template 1 Card */}
            <div className="border-2 border-border rounded-sm overflow-hidden hover:border-primary transition-colors group">
              {/* Mockup preview */}
              <div className="bg-primary h-52 relative overflow-hidden">
                <div className="absolute inset-4 bg-primary-foreground/5 rounded-sm border border-primary-foreground/10 p-4 space-y-2">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-5 h-5 bg-secondary rounded-sm" />
                    <div className="w-20 h-2 bg-primary-foreground/30 rounded-full" />
                  </div>
                  <div className="w-40 h-4 bg-primary-foreground/40 rounded-full" />
                  <div className="w-28 h-4 bg-secondary/60 rounded-full" />
                  <div className="w-52 h-2 bg-primary-foreground/20 rounded-full mt-2" />
                  <div className="w-44 h-2 bg-primary-foreground/20 rounded-full" />
                  <div className="flex gap-2 mt-3">
                    <div className="h-7 w-24 bg-secondary rounded-sm" />
                    <div className="h-7 w-20 bg-primary-foreground/10 rounded-sm border border-primary-foreground/20" />
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-10 bg-primary-foreground/10 rounded-sm border border-primary-foreground/10" />
                    ))}
                  </div>
                </div>
                <div className="absolute top-3 left-3">
                  <span className="inline-flex h-5 px-2 items-center bg-secondary text-secondary-foreground text-[10px] font-bold uppercase tracking-wide rounded-sm">Classic</span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-black text-xl uppercase tracking-tight mb-2">Template 1 — Classic</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">Clean, trust-focused layout with bold hero, services section, project gallery, testimonials, and inline contact form. Built for credibility and conversion.</p>
                <ul className="space-y-2 mb-6">
                  {["Bold full-width hero", "Service cards with gallery", "Inline lead capture form", "Testimonial section"].map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CheckCircle size={12} className="text-secondary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/demo-classic" className="block w-full h-10 flex items-center justify-center rounded-sm border-2 border-primary text-primary font-black uppercase tracking-wide hover:bg-primary hover:text-primary-foreground transition-colors text-sm"
                  data-testid="button-choose-template-1">
                  Choose Template 1 <ArrowRight size={13} className="ml-1.5" />
                </Link>
              </div>
            </div>

            {/* Template 2 Card */}
            <div className="border-2 border-secondary rounded-sm overflow-hidden group relative">
              <div className="absolute top-3 right-3 z-10">
                <span className="inline-flex h-5 px-2 items-center bg-secondary text-secondary-foreground text-[10px] font-bold uppercase tracking-wide rounded-sm">Popular</span>
              </div>
              {/* Mockup preview */}
              <div className="bg-primary h-52 relative overflow-hidden">
                <div className="grid grid-cols-2 h-full">
                  <div className="bg-primary flex flex-col justify-end p-4 space-y-1.5">
                    <div className="w-24 h-3 bg-secondary/50 rounded-full" />
                    <div className="w-28 h-4 bg-primary-foreground/60 rounded-full" />
                    <div className="w-20 h-4 bg-secondary rounded-full" />
                    <div className="w-32 h-2 bg-primary-foreground/20 rounded-full mt-1" />
                    <div className="w-28 h-2 bg-primary-foreground/20 rounded-full" />
                    <div className="flex gap-1.5 mt-2">
                      <div className="h-6 w-20 bg-secondary rounded-sm" />
                      <div className="h-6 w-16 bg-primary-foreground/10 rounded-sm border border-primary-foreground/20" />
                    </div>
                  </div>
                  <div className="relative overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=200&h=200&fit=crop&auto=format" alt="" className="w-full h-full object-cover opacity-70"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                    <div className="absolute inset-0 bg-primary/40" />
                  </div>
                </div>
                <div className="absolute top-3 left-3">
                  <span className="inline-flex h-5 px-2 items-center bg-secondary text-secondary-foreground text-[10px] font-bold uppercase tracking-wide rounded-sm">Modern</span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-black text-xl uppercase tracking-tight mb-2">Template 2 — Modern</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">Visual-first split hero, numbered service cards, vertical process timeline, team section, and a modal lead-capture flow. Built for differentiation.</p>
                <ul className="space-y-2 mb-6">
                  {["Image-left split hero", "Numbered service cards", "Vertical process timeline", "Modal lead capture"].map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CheckCircle size={12} className="text-secondary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/demo-modern" className="block w-full h-10 flex items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-black uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm"
                  data-testid="button-choose-template-2">
                  Choose Template 2 <ArrowRight size={13} className="ml-1.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHAT'S INCLUDED ── */}
      <section className="py-16 px-4 bg-primary text-primary-foreground">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-black uppercase tracking-tight">Everything Included on Every Plan</h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5">
            {included.map((item) => (
              <div key={item.label} className="bg-primary-foreground/5 border border-primary-foreground/10 rounded-sm p-5 text-center">
                <div className="w-10 h-10 bg-secondary rounded-sm flex items-center justify-center mx-auto mb-3">
                  <item.icon size={18} className="text-secondary-foreground" />
                </div>
                <div className="font-black text-sm uppercase tracking-tight mb-1">{item.label}</div>
                <div className="text-xs text-primary-foreground/50">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-3">Pricing</div>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Simple, Transparent Plans</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {tiers.map((tier) => (
              <div key={tier.name} className={`rounded-sm p-7 border-2 ${tier.highlight ? "border-secondary bg-card shadow-lg" : "border-border bg-card"}`}>
                {tier.highlight && (
                  <div className="inline-flex h-5 px-2 items-center bg-secondary text-secondary-foreground text-[10px] font-bold uppercase tracking-wide rounded-sm mb-4">Most Popular</div>
                )}
                <div className="font-black text-xl uppercase tracking-tight mb-1">{tier.name}</div>
                <div className="text-4xl font-black text-primary mb-2">{tier.price}</div>
                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">{tier.desc}</p>
                <ul className="space-y-2.5 mb-7">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle size={14} className="text-secondary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <a href="#contact" className={`block w-full h-11 flex items-center justify-center rounded-sm font-black uppercase tracking-wide text-sm transition-colors ${tier.highlight ? "bg-secondary text-secondary-foreground hover:bg-secondary/90" : "border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"}`}>
                  {tier.cta} <ArrowRight size={13} className="ml-1.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-16 px-4 bg-card border-y border-border">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
          {[
            { name: "Mark T.", role: "Owner, Summit Roofing", text: "We were up and running in two days. The staff portal alone saved us hours a week on scheduling. Absolutely worth it." },
            { name: "Diana R.", role: "Owner, Precision Electric", text: "Our old website was embarrassing. This one looks like we spent $20k — and the crew app means no more texting jobs to everyone. Game changer." },
          ].map((t, i) => (
            <div key={i} className="border border-border rounded-sm p-6 bg-background">
              <div className="flex gap-0.5 mb-4">
                {[...Array(5)].map((_, j) => <Star key={j} size={14} className="text-secondary fill-secondary" />)}
              </div>
              <p className="text-sm text-muted-foreground italic leading-relaxed mb-5">"{t.text}"</p>
              <div>
                <div className="font-black text-sm uppercase tracking-tight">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-3">FAQ</div>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Common Questions</h2>
          </div>
          <div className="space-y-2">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-border rounded-sm overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-muted/40 transition-colors"
                >
                  <span className="font-bold text-sm">{faq.q}</span>
                  {openFaq === i ? <ChevronUp size={16} className="flex-shrink-0 text-secondary" /> : <ChevronDown size={16} className="flex-shrink-0 text-muted-foreground" />}
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LEAD FORM ── */}
      <section id="contact" className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="max-w-xl mx-auto text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-secondary mb-3">Get Started</div>
          <h2 className="text-3xl font-black uppercase tracking-tight mb-3">Ready to Launch?</h2>
          <p className="text-primary-foreground/60 mb-10 text-sm">Tell us about your business and we'll get you set up within 24 hours.</p>
          {submitted ? (
            <div className="bg-primary-foreground/5 border border-primary-foreground/10 rounded-sm p-10 text-center space-y-3">
              <CheckCircle size={40} className="text-secondary mx-auto" />
              <div className="font-black text-xl uppercase tracking-tight">You're on the list!</div>
              <p className="text-primary-foreground/60 text-sm">We'll be in touch within one business day.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-left">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5 text-primary-foreground/70">Your Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full h-10 px-3 rounded-sm border border-primary-foreground/20 bg-primary-foreground/5 text-primary-foreground text-sm placeholder-primary-foreground/30 focus:outline-none focus:border-secondary"
                    placeholder="Full name" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5 text-primary-foreground/70">Phone *</label>
                  <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full h-10 px-3 rounded-sm border border-primary-foreground/20 bg-primary-foreground/5 text-primary-foreground text-sm placeholder-primary-foreground/30 focus:outline-none focus:border-secondary"
                    placeholder="(503) 555-0000" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1.5 text-primary-foreground/70">Email *</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full h-10 px-3 rounded-sm border border-primary-foreground/20 bg-primary-foreground/5 text-primary-foreground text-sm placeholder-primary-foreground/30 focus:outline-none focus:border-secondary"
                  placeholder="you@yourbusiness.com" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1.5 text-primary-foreground/70">Business Name</label>
                <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full h-10 px-3 rounded-sm border border-primary-foreground/20 bg-primary-foreground/5 text-primary-foreground text-sm placeholder-primary-foreground/30 focus:outline-none focus:border-secondary"
                  placeholder="Your Company LLC" />
              </div>
              <button type="submit" disabled={createLead.isPending}
                className="w-full h-12 bg-secondary text-secondary-foreground font-black uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm disabled:opacity-60 mt-2">
                {createLead.isPending ? "Submitting..." : "Launch My Site →"}
              </button>
              <p className="text-xs text-center text-primary-foreground/40">No credit card required to get started.</p>
            </form>
          )}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-6 px-4 border-t border-border">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="font-black uppercase tracking-tight text-foreground">ContractorSite Pro</div>
          <p>&copy; {new Date().getFullYear()} ContractorSite. Turnkey websites for contracting businesses.</p>
          <Link href="/staff-entry" className="hover:text-foreground transition-colors">Staff Login</Link>
        </div>
      </footer>
    </div>
  );
}
