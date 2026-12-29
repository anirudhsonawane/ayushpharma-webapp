import fs from "node:fs";
import path from "node:path";

const SITE_ORIGIN = "https://www.ayushpharmaeng.com";
const DIST_DIR = path.resolve("dist");
const BASE_HTML_PATH = path.join(DIST_DIR, "index.html");

const ROUTES = [
  {
    dir: "about",
    canonical: `${SITE_ORIGIN}/about`,
    title: "About Us | Ayush Pharma & Engineering — ISO 9001:2015 Certified",
    description:
      "Established in 2012 in Chhatrapati Sambhaji Nagar, Maharashtra, Ayush Pharma & Engineering brings over 18 years of combined CQV, GxP compliance, and cleanroom validation experience with founder-led oversight.",
    noscriptHtml: `
      <main style="font-family:Arial,sans-serif;max-width:960px;margin:0 auto;padding:40px 24px;color:#071a3d;background:#fff;">
        <h1>About Ayush Pharma &amp; Engineering</h1>
        <p>Established in 2012 in Chhatrapati Sambhaji Nagar, Maharashtra, Ayush Pharma &amp; Engineering (Ayush Pharma) is an ISO 9001:2015 certified organization specializing in Commissioning, Qualification &amp; Validation (CQV) and GxP compliance services across Maharashtra, Telangana, Madhya Pradesh, Gujarat, and India.</p>
        <p>Led by Founder Mr. Anand Uttam Sonawane with over 18 years of combined team experience.</p>
        <nav><a href="/">Home</a> | <a href="/services">Services</a> | <a href="/experts">Our Experts</a> | <a href="/contact">Contact</a></nav>
      </main>`,
  },
  {
    dir: "services",
    canonical: `${SITE_ORIGIN}/services`,
    title:
      "Services | Ayush Pharma & Engineering — Smoke Study, Media Fill, HVAC & CSV",
    description:
      "Explore all 7 ISO 9001:2015 certified services: Airflow Visualisation (EU GMP Annex 1), Aseptic Process Simulation (Media Fill), Pure Steam Quality Testing (EN 285 / HTM 2010), CSV & PLC Validation (21 CFR Part 11), Thermal Mapping, HVAC Validation & Gas Sampling.",
    noscriptHtml: `
      <main style="font-family:Arial,sans-serif;max-width:960px;margin:0 auto;padding:40px 24px;color:#071a3d;background:#fff;">
        <h1>Pharmaceutical Validation &amp; Engineering Services — Ayush Pharma &amp; Engineering</h1>
        <ol>
          <li>Air Flow Visualization Studies (Smoke Study) with Multi-Angle Videography (EU GMP Annex 1, ISO 14644-3, -4)</li>
          <li>Aseptic Process Simulation (Media Fill) with Multi-Angle Videography &amp; On-Site Review (FDA Guidance, EU GMP Annex 1)</li>
          <li>Pure Steam Quality Testing (EN 285, HTM 2010)</li>
          <li>Computer System Validation (CSV) &amp; PLC Validation (21 CFR Part 11, EU GMP Annex 11)</li>
          <li>Thermal Validation &amp; Mapping — Autoclave, DHS, Tunnel, Lyophilizer (EN 285, ISPE Baseline Guide)</li>
          <li>HVAC Validations (ISO 14644, ASHRAE Standards)</li>
          <li>Compressed Air &amp; Nitrogen Gas Sampling (ISO 8573)</li>
        </ol>
        <nav><a href="/">Home</a> | <a href="/about">About</a> | <a href="/experts">Our Experts</a> | <a href="/contact">Contact</a></nav>
      </main>`,
  },
  {
    dir: "experts",
    canonical: `${SITE_ORIGIN}/experts`,
    title: "Our Experts | Ayush Pharma & Engineering — Leadership & Field Team",
    description:
      "Meet Founder Anand Sonawane and the specialist CQV, airflow visualisation, media fill, HVAC, thermal mapping, and CSV validation team behind Ayush Pharma & Engineering.",
    noscriptHtml: `
      <main style="font-family:Arial,sans-serif;max-width:960px;margin:0 auto;padding:40px 24px;color:#071a3d;background:#fff;">
        <h1>Our Experts — Ayush Pharma &amp; Engineering</h1>
        <p>Founder: Mr. Anand Uttam Sonawane. Leading Ayush Pharma &amp; Engineering from Chhatrapati Sambhaji Nagar, Maharashtra, India with over 18 years of combined experience across validation strategy, airflow visualisation smoke studies, aseptic process simulations, pure steam testing, CSV/PLC, thermal mapping, HVAC validation, and regulatory audit support.</p>
        <nav><a href="/">Home</a> | <a href="/about">About</a> | <a href="/services">Services</a> | <a href="/contact">Contact</a></nav>
      </main>`,
  },
  {
    dir: "contact",
    canonical: `${SITE_ORIGIN}/contact`,
    title: "Contact Us | Ayush Pharma & Engineering — Book a Consultation",
    description:
      "Contact Ayush Pharma & Engineering at Plot No. 407, Eknathnagar, Usmanpura, Chhatrapati Sambhaji Nagar, Maharashtra. Call +91 93701 11116 or email info@ayushpharmaeng.com.",
    noscriptHtml: `
      <main style="font-family:Arial,sans-serif;max-width:960px;margin:0 auto;padding:40px 24px;color:#071a3d;background:#fff;">
        <h1>Contact Ayush Pharma &amp; Engineering</h1>
        <p>Address: Plot No. 407, Eknathnagar, Usmanpura, Chhatrapati Sambhaji Nagar, Maharashtra 431001, India</p>
        <p>Phone: +91 93701 11116 / +91 93702 22223</p>
        <p>Email: info@ayushpharmaeng.com</p>
        <nav><a href="/">Home</a> | <a href="/about">About</a> | <a href="/services">Services</a> | <a href="/experts">Our Experts</a></nav>
      </main>`,
  },
];

function escapeAttr(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

if (!fs.existsSync(BASE_HTML_PATH)) {
  console.error("Missing dist/index.html — run vite build first.");
  process.exit(1);
}

const baseHtml = fs.readFileSync(BASE_HTML_PATH, "utf8");

for (const route of ROUTES) {
  const escapedTitle = escapeAttr(route.title);
  const escapedDesc = escapeAttr(route.description);

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapedTitle}</title>`)
    .replace(
      /<link rel="canonical" href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${route.canonical}" />`,
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapedDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapedTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${escapedDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${route.canonical}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${escapedTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${escapedDesc}" />`,
    )
    .replace(
      /<noscript>[\s\S]*?<\/noscript>/,
      `<noscript>${route.noscriptHtml}\n    </noscript>`,
    );

  const outDir = path.join(DIST_DIR, route.dir);
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "index.html");
  fs.writeFileSync(outPath, html, "utf8");
  console.log(`Prerendered /${route.dir} -> ${outPath}`);
}
