export interface BrandService {
  name: string;
  desc: string;
  href: string;
}

export interface BrandStat {
  value: string;
  label: string;
}

export interface BrandReview {
  name: string;
  city: string;
  text: string;
}

export interface BrandTeamMember {
  name: string;
  role: string;
  photo?: string;
  bio: string;
}

export interface BrandCity {
  name: string;
  href?: string;
}

export interface BrandConfig {
  brandName: string;
  tagline: string;
  logoInitials: string;
  metaDescription: string;
  analyticsId: string;

  primaryHsl: string;
  secondaryHsl: string;
  accentHsl: string;

  phone: string;
  phoneHref: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;

  serviceAreaName: string;
  serviceAreaRegion: string;
  serviceAreaCities: BrandCity[];

  template: 1 | 2;

  heroBadge: string;
  heroHeadline: string;
  heroHeadlineAccent: string;
  heroSubhead: string;

  stats: BrandStat[];
  services: BrandService[];
  reviews: BrandReview[];

  founded: string;
  yearsExperience: string;
  aboutParagraphs: string[];
  trustPoints: string[];
  team: BrandTeamMember[];
}

const brand: BrandConfig = {
  brandName: "Timber & Craft",
  tagline: "Expert carpentry and custom woodworking for residential and commercial spaces.",
  logoInitials: "TC",
  metaDescription: "Custom cabinetry, hardwood flooring, and finish carpentry for homes and businesses across the greater Portland area.",
  analyticsId: "",

  primaryHsl: "25 30% 18%",
  secondaryHsl: "32 85% 48%",
  accentHsl: "16 78% 44%",

  phone: "(503) 555-0187",
  phoneHref: "tel:+15035550187",
  email: "hello@timberandcraft.com",
  address: "Portland, OR 97201",
  city: "Portland",
  state: "OR",
  zip: "97201",

  serviceAreaName: "Greater Portland",
  serviceAreaRegion: "Multnomah, Washington, and Clackamas counties",
  serviceAreaCities: [
    { name: "Portland", href: "/cities/portland" },
    { name: "Beaverton", href: "/cities/beaverton" },
    { name: "Lake Oswego", href: "/cities/lake-oswego" },
    { name: "Gresham" },
    { name: "Tigard" },
    { name: "Hillsboro" },
    { name: "Tualatin" },
    { name: "Milwaukie" },
  ],

  template: 1,

  heroBadge: "Portland's Trusted Carpentry Experts Since 2007",
  heroHeadline: "Built By Hand.",
  heroHeadlineAccent: "Built To Last.",
  heroSubhead:
    "Custom cabinetry, hardwood flooring, and finish carpentry for homes and businesses across the greater Portland area. Every cut measured twice.",

  stats: [
    { value: "17+", label: "Years Experience" },
    { value: "2k+", label: "Projects Complete" },
    { value: "100%", label: "Fully Insured" },
    { value: "5.0 ★", label: "Customer Rating" },
  ],

  services: [
    {
      name: "Custom Cabinetry",
      desc: "Handcrafted kitchen, bathroom, and built-in cabinets built to your exact dimensions and finish — no stock sizes, no compromises.",
      href: "/services/custom-cabinetry",
    },
    {
      name: "Hardwood Flooring",
      desc: "Installation, refinishing, and repair of solid and engineered hardwood floors. We match existing grain and finish so new work disappears into old.",
      href: "/services/hardwood-flooring",
    },
    {
      name: "Trim & Finish Carpentry",
      desc: "Crown molding, baseboards, wainscoting, and door casings installed cleanly and painted to a flawless finish.",
      href: "/services/trim-carpentry",
    },
  ],

  reviews: [
    {
      name: "Rachel D.",
      city: "Lake Oswego",
      text: "They built our kitchen island from scratch — matched the existing cabinets perfectly. You'd never know it wasn't original to the house.",
    },
    {
      name: "Marcus T.",
      city: "Portland",
      text: "Had them refinish 900 sq ft of hardwood floors. Done in two days, zero dust complaints from the neighbors, and the floors look brand new.",
    },
    {
      name: "Sandra K.",
      city: "Beaverton",
      text: "The crown molding work is immaculate. Every corner is tight, every line is level. I've had other contractors in before — these guys are different.",
    },
  ],

  founded: "2007",
  yearsExperience: "17+",
  aboutParagraphs: [
    "Timber & Craft was founded in 2007 by two journeymen carpenters who believed quality finish work had become a lost art. We set out to prove otherwise — one tight miter joint at a time.",
    "We specialize in residential and light commercial carpentry: custom cabinetry, hardwood flooring, and all forms of finish trim. We don't do framing or roofing — our focus is the work people actually see and touch every day.",
    "Every project is led by a licensed journeyman carpenter with a minimum of ten years of field experience. No apprentice-only crews, no subcontracted installs. When you hire us, the people who show up are the people who built our reputation.",
  ],
  trustPoints: [
    "Founded in 2007 — over 17 years of finish carpentry experience",
    "Family owned and operated — not a franchise",
    "Fully insured — general liability & workers comp",
    "Licensed journeyman carpenters on every job",
    "No job too intricate or detail-oriented",
    "No subcontractors — same trusted crew, every project",
  ],
  team: [
    {
      name: "Daniel",
      role: "Owner & Master Carpenter",
      bio: "Daniel trained as a journeyman carpenter in 2001 and founded Timber & Craft in 2007. He oversees every project personally and still swings a hammer on jobs that demand his level of precision.",
    },
    {
      name: "Claire",
      role: "Project Manager & Design Consultant",
      bio: "Claire brings a background in interior design to every cabinet and built-in consultation. She works directly with homeowners to translate ideas into detailed shop drawings before a single board is cut.",
    },
    {
      name: "Marcus",
      role: "Lead Installer",
      bio: "Marcus has been with Timber & Craft for over twelve years. His hardwood flooring work is some of the most precise in the Pacific Northwest — he's the reason our 5-star average holds.",
    },
  ],
};

export default brand;
