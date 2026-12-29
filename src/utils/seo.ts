export type SeoRouteKey = "home" | "about" | "services" | "experts" | "contact";

export interface RouteSeoMeta {
  path: string;
  canonical: string;
  title: string;
  description: string;
}

export const SITE_ORIGIN = "https://www.ayushpharmaeng.com";

export const ROUTE_SEO: Record<SeoRouteKey, RouteSeoMeta> = {
  home: {
    path: "/",
    canonical: `${SITE_ORIGIN}/`,
    title:
      "Ayush Pharma & Engineering | Airflow Visualisation, CQV & Cleanroom Validation",
    description:
      "ISO 9001:2015 certified since 2012, Ayush Pharma & Engineering delivers CQV, airflow visualisation (multi-angle smoke studies), aseptic process simulation, pure steam quality testing, CSV & PLC validation, thermal mapping, HVAC validation, and compressed gas sampling across India.",
  },
  about: {
    path: "/about",
    canonical: `${SITE_ORIGIN}/about`,
    title: "About Us | Ayush Pharma & Engineering — ISO 9001:2015 Certified",
    description:
      "Established in 2012 in Chhatrapati Sambhaji Nagar, Maharashtra, Ayush Pharma & Engineering brings over 18 years of combined CQV, GxP compliance, and cleanroom validation experience with founder-led oversight.",
  },
  services: {
    path: "/services",
    canonical: `${SITE_ORIGIN}/services`,
    title:
      "Services | Ayush Pharma & Engineering — Smoke Study, Media Fill, HVAC & CSV",
    description:
      "Explore all 7 ISO 9001:2015 certified services: Airflow Visualisation (EU GMP Annex 1), Aseptic Process Simulation (Media Fill), Pure Steam Quality Testing (EN 285 / HTM 2010), CSV & PLC Validation (21 CFR Part 11), Thermal Mapping, HVAC Validation & Gas Sampling.",
  },
  experts: {
    path: "/experts",
    canonical: `${SITE_ORIGIN}/experts`,
    title: "Our Experts | Ayush Pharma & Engineering — Leadership & Field Team",
    description:
      "Meet Founder Anand Sonawane and the specialist CQV, airflow visualisation, media fill, HVAC, thermal mapping, and CSV validation team behind Ayush Pharma & Engineering.",
  },
  contact: {
    path: "/contact",
    canonical: `${SITE_ORIGIN}/contact`,
    title: "Contact Us | Ayush Pharma & Engineering — Book a Consultation",
    description:
      "Contact Ayush Pharma & Engineering at Plot No. 407, Eknathnagar, Usmanpura, Chhatrapati Sambhaji Nagar, Maharashtra. Call +91 93701 11116 or email info@ayushpharmaeng.com.",
  },
};

function setMetaContent(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) {
    el.setAttribute("content", content);
  }
}

export function applyRouteSeo(route: SeoRouteKey) {
  const meta = ROUTE_SEO[route];
  document.title = meta.title;

  const canonical = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (canonical) {
    canonical.setAttribute("href", meta.canonical);
  }

  setMetaContent('meta[name="description"]', meta.description);
  setMetaContent('meta[property="og:title"]', meta.title);
  setMetaContent('meta[property="og:description"]', meta.description);
  setMetaContent('meta[property="og:url"]', meta.canonical);
  setMetaContent('meta[name="twitter:title"]', meta.title);
  setMetaContent('meta[name="twitter:description"]', meta.description);
}
