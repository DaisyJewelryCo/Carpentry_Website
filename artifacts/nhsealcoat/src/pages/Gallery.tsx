import { PageLayout } from "@/components/Layout";
import { Link } from "wouter";
import { useBrand } from "@/contexts/BrandContext";

const projects = [
  {
    img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=730&h=396&fit=crop&auto=format",
    title: "Custom Kitchen Cabinetry",
    type: "Custom Cabinetry",
    city: "Lake Oswego",
  },
  {
    img: "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=730&h=396&fit=crop&auto=format",
    title: "White Oak Hardwood Install",
    type: "Hardwood Flooring",
    city: "Portland",
  },
  {
    img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=730&h=396&fit=crop&auto=format",
    title: "Craftsman Workshop Build",
    type: "Custom Cabinetry",
    city: "Beaverton",
  },
  {
    img: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=730&h=396&fit=crop&auto=format",
    title: "Built-In Library Shelving",
    type: "Built-In Storage",
    city: "Portland",
  },
  {
    img: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=730&h=396&fit=crop&auto=format",
    title: "Full Kitchen Remodel",
    type: "Custom Cabinetry",
    city: "Tigard",
  },
  {
    img: "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=730&h=396&fit=crop&auto=format",
    title: "Deck Refinish & Repair",
    type: "Deck Refinishing",
    city: "Gresham",
  },
];

export default function Gallery() {
  const brand = useBrand();

  const testimonials = brand.reviews.concat([
    {
      name: "Sarah B.",
      city: "Tigard",
      text: "Great communication, showed up exactly when they said, and left zero mess. The built-in bookshelves are absolutely stunning. Easy 5 stars.",
    },
  ]);

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto px-4">
        <section className="py-16 text-center border-b border-border">
          <div className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">
            Our Work
          </div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">Gallery & Reviews</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            A selection of recent projects across the {brand.serviceAreaName} area — custom cabinetry, hardwood flooring, trim carpentry, built-ins, and deck work. Every project completed by our own crew, start to finish.
          </p>
        </section>

        <section className="py-16 border-b border-border">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-8">Recent Projects</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, i) => (
              <div key={i} className="border border-border rounded-sm overflow-hidden group hover:border-secondary transition-colors" data-testid={`card-project-${i}`}>
                <div className="h-52 overflow-hidden bg-muted relative">
                  <img
                    src={project.img}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = "none";
                      target.parentElement!.classList.add("bg-gradient-to-br", "from-primary/80", "to-primary");
                    }}
                  />
                  <div className="absolute bottom-3 left-3">
                    <span className="inline-flex h-6 px-3 items-center justify-center rounded-sm bg-secondary text-secondary-foreground text-xs font-bold uppercase tracking-wide shadow">
                      {project.type}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="font-black text-sm uppercase tracking-tight mb-1">{project.title}</div>
                  <div className="text-xs text-muted-foreground font-semibold">{project.city}, {brand.state}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="py-16 border-b border-border">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-8">What Customers Say</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="border border-border rounded-sm p-5" data-testid={`card-testimonial-${i}`}>
                <div className="flex gap-0.5 mb-3">
                  {[...Array(5)].map((_, j) => (
                    <svg key={j} className="w-4 h-4 text-secondary fill-secondary" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground italic mb-4 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-xs font-black text-muted-foreground">{t.name[0]}</div>
                  <div>
                    <div className="text-xs font-black uppercase tracking-tight">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.city}, {brand.state}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="py-16 text-center">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-3">Your Space Could Look Like This</h2>
          <p className="text-muted-foreground mb-6 text-sm">Get an instant estimate in under a minute.</p>
          <Link href="/quote" className="inline-flex h-11 px-8 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-bold uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm" data-testid="button-gallery-quote">
            Get Instant Quote
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
