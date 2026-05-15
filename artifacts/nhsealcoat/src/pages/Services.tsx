import { Link } from "wouter";
import { PageLayout } from "@/components/Layout";
import { ArrowRight, Hammer, Layers, Paintbrush, BookMarked, TreePine } from "lucide-react";
import { useBrand } from "@/contexts/BrandContext";

const services = [
  {
    icon: Hammer,
    name: "Custom Cabinetry",
    slug: "custom-cabinetry",
    description: "Handcrafted kitchen, bathroom, and built-in cabinets built to your exact dimensions. No stock sizes, no filler strips — every piece designed from scratch to fit your space perfectly.",
    price: "Starting at $3,500",
    time: "1–3 weeks",
  },
  {
    icon: Layers,
    name: "Hardwood Flooring",
    slug: "hardwood-flooring",
    description: "Installation, refinishing, and repair of solid and engineered hardwood. We match existing grain and finish patterns so new work disappears seamlessly into the old.",
    price: "Starting at $8/sq ft",
    time: "2–5 days",
  },
  {
    icon: Paintbrush,
    name: "Trim & Finish Carpentry",
    slug: "trim-carpentry",
    description: "Crown molding, baseboards, wainscoting, door casings, and coffered ceilings — installed cleanly and finished to a perfect paint-ready surface.",
    price: "Starting at $1,200",
    time: "1–3 days",
  },
  {
    icon: BookMarked,
    name: "Built-In Storage",
    slug: "built-ins",
    description: "Floor-to-ceiling bookshelves, mudroom lockers, home office built-ins, and entertainment centers. Custom-designed to maximize your space and match your home's trim profile.",
    price: "Starting at $2,800",
    time: "1–2 weeks",
  },
  {
    icon: TreePine,
    name: "Deck Refinishing",
    slug: "deck-refinishing",
    description: "Complete deck restoration: sanding, staining, sealing, and board replacement where needed. We bring weathered decks back to life and protect them for another decade.",
    price: "Starting at $1,500",
    time: "2–4 days",
  },
];

export default function Services() {
  const brand = useBrand();

  return (
    <PageLayout>
      <div className="py-16 px-4 max-w-6xl mx-auto">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-bold text-foreground uppercase tracking-wider mb-4">
            What We Do
          </div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">Our Services</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Finish carpentry, custom woodwork, and hardwood flooring for homes and businesses across {brand.serviceAreaName}. Every project led by a licensed journeyman carpenter.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {services.map((service) => (
            <div key={service.name} className="border border-border rounded-md p-6 hover:border-secondary transition-colors group" data-testid={`card-service-${service.slug}`}>
              <div className="flex items-start gap-4 mb-4">
                <div className="w-10 h-10 bg-secondary/10 rounded-sm flex items-center justify-center flex-shrink-0">
                  <service.icon size={20} className="text-secondary" />
                </div>
                <div>
                  <h3 className="font-black text-lg uppercase tracking-tight">{service.name}</h3>
                  <div className="flex gap-4 text-xs text-muted-foreground font-semibold mt-1">
                    <span>{service.price}</span>
                    <span>·</span>
                    <span>{service.time}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">{service.description}</p>
              <Link href={`/services/${service.slug}`} className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-secondary hover:gap-3 transition-all">
                Learn More <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>

        <div className="bg-primary text-primary-foreground rounded-md p-8 text-center">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-3">Ready to Get Started?</h2>
          <p className="text-primary-foreground/70 mb-6">Get an instant price estimate or schedule a free on-site consultation.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/quote" className="inline-flex h-11 px-8 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-bold uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm">
              Get Instant Quote
            </Link>
            <Link href="/book" className="inline-flex h-11 px-8 items-center justify-center rounded-sm border-2 border-primary-foreground/30 text-primary-foreground font-bold uppercase tracking-wide hover:bg-primary-foreground/10 transition-colors text-sm">
              Book Consultation
            </Link>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
