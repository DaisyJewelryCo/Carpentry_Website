import { useState } from "react";
import { Link } from "wouter";
import { PageLayout } from "@/components/Layout";
import { useCalculateQuote, useCreateLead } from "@workspace/api-client-react";
import { Calculator, ArrowRight, CheckCircle, ArrowLeft } from "lucide-react";
import { useBrand } from "@/contexts/BrandContext";

type Step = "dimensions" | "estimate" | "contact" | "done";

export default function Quote() {
  const brand = useBrand();
  const [step, setStep] = useState<Step>("dimensions");
  const [dimensions, setDimensions] = useState({
    length: "",
    width: "",
    serviceType: "custom-cabinetry",
    crackSealing: false,
    commercial: false,
    city: "",
  });
  const [contact, setContact] = useState({ name: "", email: "", phone: "", address: "" });

  const calculateQuote = useCalculateQuote();
  const createLead = useCreateLead();

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    calculateQuote.mutate(
      {
        data: {
          length: Number(dimensions.length),
          width: Number(dimensions.width),
          serviceType: dimensions.serviceType,
          crackSealing: dimensions.crackSealing,
          commercial: dimensions.commercial,
          city: dimensions.city,
        },
      },
      { onSuccess: () => setStep("estimate") }
    );
  };

  const handleSubmitLead = (e: React.FormEvent) => {
    e.preventDefault();
    createLead.mutate(
      {
        data: {
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          address: contact.address,
          city: dimensions.city || "Unknown",
          serviceInterest: dimensions.serviceType,
          source: "quote-tool",
          notes: `Est. ${calculateQuote.data?.squareFootage} sqft. Range: $${calculateQuote.data?.minPrice}–$${calculateQuote.data?.maxPrice}`,
        },
      },
      { onSuccess: () => setStep("done") }
    );
  };

  const estimate = calculateQuote.data;

  const serviceLabels: Record<string, string> = {
    "custom-cabinetry": "Custom Cabinetry",
    "hardwood-flooring": "Hardwood Flooring",
    "trim-carpentry": "Trim & Finish Carpentry",
    "built-ins": "Built-In Shelving & Storage",
    "deck-refinishing": "Deck Repair & Refinishing",
  };

  return (
    <PageLayout>
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">
            <Calculator size={12} className="mr-1.5" />
            Instant Quote
          </div>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-3">Get Your Price</h1>
          <p className="text-muted-foreground text-sm">Tell us about your project for an instant estimate. No obligation.</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-10">
          {(["dimensions", "estimate", "contact", "done"] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-sm flex items-center justify-center text-xs font-black ${step === s ? "bg-secondary text-secondary-foreground" : (["estimate", "contact", "done"].indexOf(step) > i ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}`}>
                {i + 1}
              </div>
              {i < 3 && <div className={`flex-1 h-0.5 ${["estimate", "contact", "done"].indexOf(step) > i ? "bg-primary" : "bg-muted"}`} style={{ width: 24 }} />}
            </div>
          ))}
        </div>

        {step === "dimensions" && (
          <form onSubmit={handleCalculate} className="space-y-5">
            <div>
              <h2 className="font-black uppercase tracking-tight text-lg mb-5">Project Details</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Space Length (feet) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={dimensions.length}
                    onChange={(e) => setDimensions({ ...dimensions, length: e.target.value })}
                    className="w-full h-11 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                    placeholder="e.g. 20"
                    data-testid="input-length"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Space Width (feet) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={dimensions.width}
                    onChange={(e) => setDimensions({ ...dimensions, width: e.target.value })}
                    className="w-full h-11 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                    placeholder="e.g. 15"
                    data-testid="input-width"
                  />
                </div>
              </div>
              {dimensions.length && dimensions.width && (
                <div className="text-xs text-muted-foreground bg-muted px-3 py-2 rounded-sm font-semibold">
                  Estimated project area: {(Number(dimensions.length) * Number(dimensions.width)).toLocaleString()} sq ft
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Service Type *</label>
              <select
                value={dimensions.serviceType}
                onChange={(e) => setDimensions({ ...dimensions, serviceType: e.target.value })}
                className="w-full h-11 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                data-testid="select-service-type"
              >
                <option value="custom-cabinetry">Custom Cabinetry</option>
                <option value="hardwood-flooring">Hardwood Flooring</option>
                <option value="trim-carpentry">Trim & Finish Carpentry</option>
                <option value="built-ins">Built-In Shelving & Storage</option>
                <option value="deck-refinishing">Deck Repair & Refinishing</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Your City</label>
              <input
                type="text"
                value={dimensions.city}
                onChange={(e) => setDimensions({ ...dimensions, city: e.target.value })}
                className="w-full h-11 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                placeholder={`${brand.city}, ${brand.serviceAreaCities[1]?.name ?? "Beaverton"}...`}
                data-testid="input-city"
              />
            </div>

            <div className="flex flex-col gap-3 pt-1">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={dimensions.crackSealing}
                  onChange={(e) => setDimensions({ ...dimensions, crackSealing: e.target.checked })}
                  className="w-4 h-4"
                  data-testid="checkbox-crack-sealing"
                />
                <span className="text-sm font-semibold">Add staining / finishing <span className="text-muted-foreground font-normal">(recommended for flooring & decks)</span></span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dimensions.commercial}
                  onChange={(e) => setDimensions({ ...dimensions, commercial: e.target.checked })}
                  className="w-4 h-4"
                  data-testid="checkbox-commercial"
                />
                <span className="text-sm font-semibold">Commercial property</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={calculateQuote.isPending}
              className="w-full h-11 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm disabled:opacity-60 flex items-center justify-center gap-2"
              data-testid="button-calculate"
            >
              {calculateQuote.isPending ? "Calculating..." : <>Calculate My Quote <ArrowRight size={14} /></>}
            </button>
          </form>
        )}

        {step === "estimate" && estimate && (
          <div className="space-y-6">
            <h2 className="font-black uppercase tracking-tight text-lg">Your Estimate</h2>

            <div className="border-2 border-secondary rounded-md p-6 text-center">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Estimated Price Range</div>
              <div className="text-4xl font-black text-foreground mb-1">
                ${estimate.minPrice.toLocaleString()} – ${estimate.maxPrice.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">
                {estimate.squareFootage.toLocaleString()} sq ft · {serviceLabels[dimensions.serviceType] ?? dimensions.serviceType} · Final price based on on-site assessment
              </div>
            </div>

            <div className="border border-border rounded-sm">
              <div className="px-4 py-3 border-b border-border">
                <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Breakdown</h3>
              </div>
              {estimate.breakdown.map((item, i) => (
                <div key={i} className="flex justify-between items-center px-4 py-3 border-b border-border last:border-b-0">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-bold">${item.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="bg-muted rounded-sm p-4 text-xs text-muted-foreground">
              This estimate is based on standard rates for the {brand.serviceAreaName} area. Final price may vary based on material selection, existing conditions, site accessibility, and project complexity. We'll give you a firm price after a free on-site consultation.
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setStep("contact")}
                className="flex-1 h-11 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm flex items-center justify-center gap-2"
                data-testid="button-get-exact-quote"
              >
                Get Exact Quote <ArrowRight size={14} />
              </button>
              <button
                onClick={() => setStep("dimensions")}
                className="h-11 px-6 border border-border text-foreground font-bold uppercase tracking-wide rounded-sm hover:border-secondary transition-colors text-sm flex items-center justify-center gap-2"
                data-testid="button-recalculate"
              >
                <ArrowLeft size={14} /> Recalculate
              </button>
            </div>
          </div>
        )}

        {step === "contact" && (
          <form onSubmit={handleSubmitLead} className="space-y-4">
            <h2 className="font-black uppercase tracking-tight text-lg mb-1">Get Your Exact Quote</h2>
            <p className="text-sm text-muted-foreground mb-5">Enter your info and we'll follow up with a firm price and scheduling options.</p>

            {estimate && (
              <div className="bg-secondary/10 border border-secondary/30 rounded-sm px-4 py-3 text-sm font-bold mb-2">
                Estimate: ${estimate.minPrice.toLocaleString()} – ${estimate.maxPrice.toLocaleString()} ({estimate.squareFootage.toLocaleString()} sq ft)
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Name *</label>
                <input type="text" required value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50" placeholder="Full name" data-testid="input-contact-name" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Phone *</label>
                <input type="tel" required value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50" placeholder={brand.phone} data-testid="input-contact-phone" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Email *</label>
              <input type="email" required value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50" placeholder="you@example.com" data-testid="input-contact-email" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide mb-1.5">Property Address *</label>
              <input type="text" required value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} className="w-full h-10 px-3 rounded-sm border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50" placeholder={`123 Oak St, ${brand.city}`} data-testid="input-contact-address" />
            </div>

            <button type="submit" disabled={createLead.isPending} className="w-full h-11 bg-secondary text-secondary-foreground font-bold uppercase tracking-wide rounded-sm hover:bg-secondary/90 transition-colors text-sm disabled:opacity-60" data-testid="button-submit-quote">
              {createLead.isPending ? "Submitting..." : "Submit for Exact Quote"}
            </button>
            <button type="button" onClick={() => setStep("estimate")} className="w-full h-10 text-sm text-muted-foreground font-semibold hover:text-foreground transition-colors flex items-center justify-center gap-1.5" data-testid="button-back-estimate">
              <ArrowLeft size={14} /> Back to Estimate
            </button>
          </form>
        )}

        {step === "done" && (
          <div className="text-center space-y-5 py-8">
            <CheckCircle size={48} className="text-secondary mx-auto" />
            <h2 className="text-2xl font-black uppercase tracking-tight">You're All Set!</h2>
            <p className="text-muted-foreground">We received your quote request and will contact you within 24 hours with a firm price and available appointment times.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Link href="/book" className="inline-flex h-11 px-6 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-bold uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm" data-testid="link-book-now">
                Book Appointment
              </Link>
              <Link href="/site" className="inline-flex h-11 px-6 items-center justify-center rounded-sm border border-border font-bold uppercase tracking-wide hover:border-secondary transition-colors text-sm" data-testid="link-home">
                Back to Home
              </Link>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
