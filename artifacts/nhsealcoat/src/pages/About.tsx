import { Link } from "wouter";
import { PageLayout } from "@/components/Layout";
import { MapPin, CheckCircle } from "lucide-react";
import { useBrand } from "@/contexts/BrandContext";

export default function About() {
  const brand = useBrand();

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4">
        <section className="py-16 border-b border-border">
          <div className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider mb-4">
            About Us
          </div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">
            {brand.serviceAreaName}'s Pavement<br />Maintenance Specialists
          </h1>
          <div className="max-w-2xl space-y-4 text-muted-foreground">
            {brand.aboutParagraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <section className="py-16 border-b border-border">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: brand.founded, label: "Est." },
              { value: brand.yearsExperience, label: "Years Exp." },
              { value: "100%", label: "Insured" },
              { value: "5.0 ★", label: "Rated" },
            ].map((stat) => (
              <div key={stat.label} data-testid={`stat-${stat.label.toLowerCase().replace(" ", "-")}`}>
                <div className="text-4xl font-black text-primary mb-2">{stat.value}</div>
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="py-16 border-b border-border">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-8">
            Why {brand.serviceAreaName} Customers Choose Us
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {brand.trustPoints.map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <CheckCircle size={16} className="text-secondary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground">{item}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="py-16 border-b border-border">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-8">The Team</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {brand.team.map((member) => (
              <div key={member.name} className="border border-border rounded-sm p-6 flex flex-col items-center text-center gap-4" data-testid={`card-team-${member.name.toLowerCase()}`}>
                <div className="w-20 h-20 rounded-full bg-muted flex-shrink-0 border-2 border-border flex items-center justify-center overflow-hidden">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                        const fallback = target.parentElement!.querySelector(".fallback-initial") as HTMLElement;
                        if (fallback) fallback.style.display = "flex";
                      }}
                    />
                  ) : null}
                  <span
                    className="fallback-initial w-full h-full flex items-center justify-center font-black text-2xl text-muted-foreground"
                    style={{ display: member.photo ? "none" : "flex" }}
                  >
                    {member.name[0]}
                  </span>
                </div>
                <div>
                  <div className="font-black text-base uppercase tracking-tight">{member.name}</div>
                  <div className="text-xs text-secondary font-bold uppercase tracking-wide mt-0.5 mb-3">{member.role}</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="py-16">
          <div className="flex items-start gap-3 mb-6">
            <MapPin size={20} className="text-secondary flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Service Area</h2>
              <p className="text-sm text-muted-foreground mb-4">
                We serve most of {brand.serviceAreaRegion}. Not sure if we cover your area? Just call.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {brand.serviceAreaCities.map((city) => (
              <span key={city.name} className="inline-flex h-8 px-4 items-center justify-center rounded-sm border border-border text-xs font-bold uppercase tracking-wide">
                {city.name}, {brand.state}
              </span>
            ))}
          </div>

          <div className="mt-12 bg-primary text-primary-foreground rounded-md p-8 text-center">
            <h3 className="text-xl font-black uppercase tracking-tight mb-3">Get a Free Estimate</h3>
            <p className="text-primary-foreground/70 text-sm mb-6">Use our instant quote tool or schedule a free on-site assessment.</p>
            <Link href="/quote" className="inline-flex h-11 px-8 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-bold uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm" data-testid="button-about-quote">
              Get Instant Quote
            </Link>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
