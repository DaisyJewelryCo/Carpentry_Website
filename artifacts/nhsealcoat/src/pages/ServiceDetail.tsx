import { Link, useParams } from "wouter";
import { PageLayout } from "@/components/Layout";
import { CheckCircle, ArrowRight, Clock, DollarSign, MapPin } from "lucide-react";
import { useBrand } from "@/contexts/BrandContext";

const serviceData = {
  "custom-cabinetry": {
    title: "Custom Cabinetry",
    tagline: "Built to fit — not forced to fit",
    description: "Every cabinet we build starts with your measurements, your finish choice, and your storage needs. No stock sizes, no filler strips. We mill, assemble, and install each piece in-house so you get a result that looks like it was always part of your home.",
    priceRange: "$3,500 – $25,000+",
    timeRange: "1–3 weeks",
    process: [
      "Free on-site consultation and measurement",
      "Custom design drawings and finish samples",
      "Written quote broken down by component",
      "Shop fabrication with client sign-off on materials",
      "Professional installation by our own crew",
      "Final walkthrough and punch-list",
    ],
    benefits: [
      "Built to your exact dimensions — no awkward gaps",
      "Dovetail joinery and soft-close hardware standard",
      "Matching any existing trim profile in your home",
      "Choice of paint-grade or stain-grade wood species",
      "10-year craftsmanship warranty on structure",
      "No subcontractors — same team start to finish",
    ],
    faq: [
      { q: "How long does the design process take?", a: "Typically 1–2 weeks from consultation to approved drawings, depending on project complexity. Rush timelines are available for an additional fee." },
      { q: "Do you match existing cabinets?", a: "Yes — we can match door profiles, finish colors, and hardware to blend new work with your existing cabinetry. We take samples and do finish testing before installation." },
      { q: "What wood species do you work with?", a: "We work with maple, cherry, oak, walnut, alder, and paint-grade poplar. We can source most species on request." },
    ],
  },
  "hardwood-flooring": {
    title: "Hardwood Flooring",
    tagline: "Installed right — and refinished right",
    description: "We install, refinish, and repair solid and engineered hardwood flooring for residential and commercial spaces. Our dustless sanding system keeps your home clean, and our finish matching process means repairs and new additions disappear into the existing floor.",
    priceRange: "$8 – $18 / sq ft installed",
    timeRange: "2–5 days",
    process: [
      "Subfloor inspection and moisture testing",
      "Acclimation of hardwood (48–72 hours on-site)",
      "Installation with hidden fasteners or glue-down",
      "Dustless sanding system — three-grit progression",
      "Stain application (or natural finish)",
      "Two to three coats of oil-modified or water-based finish",
    ],
    benefits: [
      "Dustless sanding — no dust cloud in your home",
      "Precision color matching for repairs and additions",
      "All species: oak, maple, cherry, walnut, hickory",
      "Solid and engineered hardwood installation",
      "Radiant heat compatible installation methods",
      "Commercial-grade finish options available",
    ],
    faq: [
      { q: "How long until I can walk on the floor?", a: "Light foot traffic after 24 hours. Furniture after 72 hours. Full cure for rugs and heavy loads is 7–10 days, depending on finish type." },
      { q: "Can you match my existing floors?", a: "In almost all cases yes — we take floor samples, test stain combinations, and get client approval before proceeding. Perfect matching depends on species, age, and existing finish type." },
      { q: "What's the difference between solid and engineered?", a: "Solid hardwood is a single plank of wood and can be refinished many times over decades. Engineered has a real wood veneer over a plywood core and handles humidity better — recommended for basements and over radiant heat." },
    ],
  },
  "trim-carpentry": {
    title: "Trim & Finish Carpentry",
    tagline: "The details that make the difference",
    description: "Crown molding, baseboards, wainscoting, door casings, coffered ceilings, and picture rail — the finish trim work that defines a room's character. We measure, cut, and install everything in-house, then caulk and prime for a paint-ready handoff.",
    priceRange: "$1,200 – $8,000",
    timeRange: "1–3 days",
    process: [
      "Room measurement and profile selection",
      "Material ordering and acclimation",
      "Scribing and coping corners for tight fits",
      "Nailing, gluing, and pinning to structure",
      "Caulking all gaps — paint-ready handoff",
      "Final inspection with client",
    ],
    benefits: [
      "Coped corners — not just mitered — for tight joints",
      "Custom profile matching for older homes",
      "Crown molding on cathedral and vaulted ceilings",
      "Wainscoting, shiplap, and board & batten panels",
      "Paint-grade and stain-grade options",
      "Delivered paint-ready — no sanding needed after us",
    ],
    faq: [
      { q: "Can you match old trim profiles?", a: "Yes — we work with local millwork shops that can run custom profiles from a sample. Bring us a piece of your existing trim and we can match it." },
      { q: "Do you paint the trim too?", a: "We deliver trim caulked and primed for paint. We partner with trusted painters and can refer you, but painting is not part of our scope." },
      { q: "What's included in a typical trim package?", a: "A standard package includes baseboards, door casings (both sides), and window casings. Crown molding is priced separately based on ceiling height and room size." },
    ],
  },
  "built-ins": {
    title: "Built-In Storage",
    tagline: "Custom storage that looks like it was always there",
    description: "From floor-to-ceiling bookshelves to mudroom lockers to home office workstations — we design and build storage solutions that fit your space perfectly and match your home's existing trim. Every built-in is fabricated in our shop and installed by the same crew that built it.",
    priceRange: "$2,800 – $15,000+",
    timeRange: "1–2 weeks",
    process: [
      "On-site design consultation and measurement",
      "CAD drawings and 3D sketch for approval",
      "Shop fabrication — MDF or solid wood per spec",
      "On-site installation and scribing to walls",
      "Integration with existing trim profiles",
      "Paint-ready handoff or painted finish option",
    ],
    benefits: [
      "Maximizes vertical space most furniture ignores",
      "Scribes perfectly to out-of-plumb walls",
      "Integrated lighting and wire management",
      "Soft-close doors and drawers standard",
      "Adjustable shelving on concealed pin hardware",
      "Blends seamlessly with existing home character",
    ],
    faq: [
      { q: "How do built-ins handle walls that aren't plumb?", a: "We scribe every unit on-site so it fits flush against your actual walls — not theoretical perfect walls. This is one of the biggest advantages of custom over furniture-grade options." },
      { q: "What are common built-in projects?", a: "The most popular are: living room entertainment centers with flanking shelves, office desks with overhead storage, mudroom locker benches, and bedroom closet systems." },
      { q: "Can you add built-ins to an older home without matching its style?", a: "We always recommend matching the home's existing millwork profile, but modern minimalist built-ins in an older home can also work beautifully — we'll show you both options." },
    ],
  },
  "deck-refinishing": {
    title: "Deck Refinishing",
    tagline: "Restore your deck — don't replace it",
    description: "A neglected deck doesn't mean a dead deck. Our refinishing process strips old finish, replaces damaged boards, sands the surface smooth, and applies a penetrating stain and sealant that protects against the Pacific Northwest's wet climate for years.",
    priceRange: "$1,500 – $6,000",
    timeRange: "2–4 days",
    process: [
      "Full deck inspection — structure, fasteners, boards",
      "Pressure washing and cleaner application",
      "Board replacement (charged per board as needed)",
      "Sanding — 60, 80, and 100 grit progression",
      "Stain or clear sealant application (two coats)",
      "Hardware tightening and final walk-through",
    ],
    benefits: [
      "Costs a fraction of full deck replacement",
      "Identifies and replaces only damaged boards",
      "Premium penetrating stain — not surface paint",
      "UV and moisture protection for 5–7 years",
      "Structural inspection included at no charge",
      "Removes mold, mildew, and gray weathering",
    ],
    faq: [
      { q: "How do I know if my deck can be refinished vs. replaced?", a: "We'll inspect the joists, ledger board, and posts during our free assessment. If the structure is sound, refinishing almost always makes more sense economically." },
      { q: "What stain products do you use?", a: "We use Defy Extreme and Armstrong Clark penetrating stains — both rated for Pacific Northwest moisture levels. We offer a range of tones from clear natural to dark walnut." },
      { q: "How long until the deck is usable after refinishing?", a: "Light foot traffic after 24 hours. Furniture after 48–72 hours. We'll give you exact timing based on temperature and humidity on your job." },
    ],
  },
};

export default function ServiceDetail() {
  const brand = useBrand();
  const params = useParams<{ slug: string }>();
  const slug = params.slug ?? "custom-cabinetry";
  const service = serviceData[slug as keyof typeof serviceData] ?? serviceData["custom-cabinetry"];

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4">
        <section className="py-16 border-b border-border">
          <div className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">
            Our Services
          </div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-3">{service.title}</h1>
          <p className="text-secondary font-bold text-sm uppercase tracking-wide mb-4">{service.tagline}</p>
          <p className="text-lg text-muted-foreground mb-6 max-w-xl leading-relaxed">{service.description}</p>
          <div className="flex flex-wrap gap-4 text-sm font-semibold mb-8">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <DollarSign size={14} className="text-secondary" />
              {service.priceRange}
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock size={14} className="text-secondary" />
              {service.timeRange}
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <MapPin size={14} className="text-secondary" />
              {brand.serviceAreaName}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/quote" className="inline-flex h-11 px-8 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-bold uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm" data-testid="button-get-quote">
              Get Instant Quote
            </Link>
            <Link href="/book" className="inline-flex h-11 px-8 items-center justify-center rounded-sm border-2 border-border text-foreground font-bold uppercase tracking-wide hover:border-secondary transition-colors text-sm">
              Book Consultation
            </Link>
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-12 py-16">
          <div>
            <h2 className="text-xl font-black uppercase tracking-tight mb-6">Our Process</h2>
            <ol className="space-y-4">
              {service.process.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-secondary rounded-sm flex items-center justify-center text-xs font-black text-secondary-foreground">{i + 1}</span>
                  <span className="text-sm text-muted-foreground pt-0.5 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-xl font-black uppercase tracking-tight mb-6">Benefits</h2>
            <ul className="space-y-3">
              {service.benefits.map((benefit, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-secondary flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground leading-relaxed">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <section className="border-t border-border py-16">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-8">Common Questions</h2>
          <div className="space-y-5">
            {service.faq.map((item, i) => (
              <div key={i} className="border border-border rounded-sm p-5">
                <h3 className="font-bold text-sm uppercase tracking-wide mb-2">{item.q}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="bg-primary text-primary-foreground rounded-md p-8 text-center mb-16">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-3">Ready to Start Your Project?</h2>
          <p className="text-primary-foreground/70 mb-6 text-sm">Get an estimate in under 2 minutes — no obligation.</p>
          <Link href="/quote" className="inline-flex h-11 px-8 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-bold uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm" data-testid="button-quote-cta">
            Get My Estimate <ArrowRight size={14} className="ml-2" />
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
