import { useState } from "react";
import { PageLayout } from "@/components/Layout";
import { useCreateLead } from "@workspace/api-client-react";
import { Phone, Mail, MapPin, Clock, CheckCircle } from "lucide-react";

export default function Contact() {
  const createLead = useCreateLead();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", city: "", serviceInterest: "sealcoating", notes: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createLead.mutate(
      { data: { ...form, source: "contact-form" } },
      {
        onSuccess: () => setSubmitted(true),
      }
    );
  };

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="mb-12">
          <div className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">
            Get In Touch
          </div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">Contact Us</h1>
          <p className="text-muted-foreground max-w-xl">Ready to get started? Send us a message or give us a call. We respond to all inquiries within 24 hours.</p>
        </div>

        <div className="grid md:grid-cols-5 gap-12">
          {/* Form */}
          <div className="md:col-span-3">
            {submitted ? (
              <div className="border border-border rounded-md p-8 text-center space-y-4">
                <CheckCircle size={40} className="text-secondary mx-auto" />
                <h3 className="text-xl font-black uppercase tracking-tight">Message Sent!</h3>
                <p className="text-muted-foreground text-sm">We'll get back to you within 24 hours. For urgent requests, call us at (603) 555-0123.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Name *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                      placeholder="Your full name"
                      data-testid="input-name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Phone *</label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                      placeholder="(603) 555-0000"
                      data-testid="input-phone"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                    placeholder="you@example.com"
                    data-testid="input-email"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Street Address *</label>
                    <input
                      type="text"
                      required
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                      placeholder="123 Main St"
                      data-testid="input-address"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">City *</label>
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                      placeholder="Manchester"
                      data-testid="input-city"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Service Needed</label>
                  <select
                    value={form.serviceInterest}
                    onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })}
                    className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                    data-testid="select-service"
                  >
                    <option value="sealcoating">Driveway Sealcoating</option>
                    <option value="crack-sealing">Crack Sealing</option>
                    <option value="line-striping">Line Striping</option>
                    <option value="commercial">Commercial Lot</option>
                    <option value="other">Not Sure / Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Message</label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50 resize-none"
                    placeholder="Tell us about your driveway, lot size, or any special requirements..."
                    data-testid="textarea-message"
                  />
                </div>
                <button
                  type="submit"
                  disabled={createLead.isPending}
                  className="w-full h-11 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm disabled:opacity-60"
                  data-testid="button-submit-contact"
                >
                  {createLead.isPending ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>

          {/* Info */}
          <div className="md:col-span-2 space-y-6">
            <div className="border border-border rounded-sm p-5 space-y-4">
              <h3 className="font-black text-sm uppercase tracking-tight">Contact Info</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Phone size={14} className="text-secondary mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-0.5">Phone</div>
                    <a href="tel:+16035550123" className="text-sm font-semibold hover:text-secondary transition-colors">(603) 555-0123</a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail size={14} className="text-secondary mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-0.5">Email</div>
                    <a href="mailto:info@nhsealcoat.com" className="text-sm font-semibold hover:text-secondary transition-colors">info@nhsealcoat.com</a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin size={14} className="text-secondary mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-0.5">Based In</div>
                    <span className="text-sm font-semibold">Manchester, NH 03103</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock size={14} className="text-secondary mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-0.5">Hours</div>
                    <span className="text-sm font-semibold">Mon–Sat: 7am – 6pm</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-border rounded-sm p-5">
              <h3 className="font-black text-sm uppercase tracking-tight mb-3">Service Area</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                We serve Manchester, Concord, Nashua, Bedford, Londonderry, Goffstown, Hooksett, Merrimack, Derry, Auburn, and surrounding communities in southern NH.
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
