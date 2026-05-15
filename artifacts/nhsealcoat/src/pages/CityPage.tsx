import { Link, useParams } from "wouter";
import { PageLayout } from "@/components/Layout";
import { CheckCircle, MapPin, Star } from "lucide-react";

const cityData: Record<string, { name: string; county: string; description: string; neighborhoods: string[]; nearby: string[] }> = {
  manchester: {
    name: "Manchester",
    county: "Hillsborough County",
    description: "Manchester is NH's largest city and a major hub for our operations. We've sealed thousands of driveways across the Queen City's neighborhoods, from the South End to Hooksett Road.",
    neighborhoods: ["South Manchester", "North End", "West Side", "Rimmon Heights", "Goffe's Falls"],
    nearby: ["Goffstown", "Bedford", "Hooksett", "Auburn"],
  },
  concord: {
    name: "Concord",
    county: "Merrimack County",
    description: "Concord driveways face harsh winters and freeze-thaw cycles that accelerate pavement deterioration. Our sealcoating services protect Concord homeowners' investments year-round.",
    neighborhoods: ["Downtown Concord", "East Concord", "West Concord", "Penacook"],
    nearby: ["Bow", "Loudon", "Northfield", "Canterbury"],
  },
  nashua: {
    name: "Nashua",
    county: "Hillsborough County",
    description: "Nashua is one of our busiest service areas. From residential driveways in the South End to large commercial lots downtown, we handle it all with the same care and precision.",
    neighborhoods: ["Downtown Nashua", "South Nashua", "West Hollis", "Mine Falls"],
    nearby: ["Merrimack", "Hudson", "Hollis", "Milford"],
  },
};

const reviews: Record<string, Array<{ name: string; text: string }>> = {
  manchester: [
    { name: "Paul D.", text: "Used NH Sealcoat two years in a row for my Manchester driveway. Always professional, always clean, always on time. Best in the city." },
    { name: "Sandra K.", text: "They sealed our double-wide driveway on North River Road. Looks brand new. Great price and done in half a day." },
  ],
  concord: [
    { name: "Mike T.", text: "Third year using them in Concord. The driveway holds up through winter every time. Worth every penny." },
    { name: "Amy L.", text: "Quick, clean, professional. Our Concord driveway has never looked better. Will use again next year." },
  ],
  nashua: [
    { name: "Chris B.", text: "They did our entire Nashua commercial parking lot — 80 spaces — in a single day. Exceptional work." },
    { name: "Janet M.", text: "Best sealcoating company in Nashua. Honest pricing, shows up when they say, and does excellent work." },
  ],
};

export default function CityPage() {
  const params = useParams<{ city: string }>();
  const citySlug = params.city ?? "manchester";
  const city = cityData[citySlug] ?? cityData.manchester;
  const cityReviews = reviews[citySlug] ?? reviews.manchester;

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4">
        <section className="py-16 border-b border-border">
          <div className="flex items-center gap-2 mb-4">
            <MapPin size={16} className="text-secondary" />
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{city.county}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">
            Sealcoating in {city.name}, NH
          </h1>
          <p className="text-muted-foreground max-w-2xl mb-8">{city.description}</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/quote" className="inline-flex h-11 px-8 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-bold uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm" data-testid="button-city-quote">
              Get Instant Quote
            </Link>
            <Link href="/book" className="inline-flex h-11 px-8 items-center justify-center rounded-sm border-2 border-border font-bold uppercase tracking-wide hover:border-secondary transition-colors text-sm" data-testid="button-city-book">
              Book Appointment
            </Link>
          </div>
        </section>

        <section className="py-16 border-b border-border">
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight mb-6">Services in {city.name}</h2>
              <ul className="space-y-3">
                {["Residential Driveway Sealcoating", "Commercial Parking Lot Sealcoating", "Crack Sealing & Repair", "Line Striping & Markings", "Free On-Site Estimates"].map((s, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle size={14} className="text-secondary mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-muted-foreground">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight mb-6">Neighborhoods We Serve</h2>
              <div className="flex flex-wrap gap-2 mb-6">
                {city.neighborhoods.map((n) => (
                  <span key={n} className="inline-flex h-7 px-3 items-center rounded-sm border border-border text-xs font-semibold">{n}</span>
                ))}
              </div>
              <h3 className="font-black uppercase tracking-tight text-sm mb-3">Also Serving Nearby</h3>
              <div className="flex flex-wrap gap-2">
                {city.nearby.map((n) => (
                  <span key={n} className="inline-flex h-7 px-3 items-center rounded-sm bg-muted text-xs font-semibold">{n}, NH</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 border-b border-border">
          <h2 className="text-xl font-black uppercase tracking-tight mb-6">{city.name} Customer Reviews</h2>
          <div className="space-y-4">
            {cityReviews.map((review, i) => (
              <div key={i} className="border border-border rounded-sm p-5" data-testid={`card-review-${i}`}>
                <div className="flex gap-0.5 mb-3">
                  {[...Array(5)].map((_, j) => <Star key={j} size={12} className="text-secondary fill-secondary" />)}
                </div>
                <p className="text-sm text-muted-foreground italic mb-3">"{review.text}"</p>
                <span className="text-xs font-black uppercase tracking-tight">— {review.name}, {city.name}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="py-16 text-center">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-3">Get a Price for Your {city.name} Property</h2>
          <p className="text-muted-foreground text-sm mb-6">Use our instant quote calculator for an estimate in under 60 seconds.</p>
          <Link href="/quote" className="inline-flex h-11 px-8 items-center justify-center rounded-sm bg-secondary text-secondary-foreground font-bold uppercase tracking-wide hover:bg-secondary/90 transition-colors text-sm" data-testid="button-city-quote-bottom">
            Calculate My Quote
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
