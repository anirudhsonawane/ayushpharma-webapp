import "./footerStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   AURORA EDITORIAL FOOTER
========================================= */

const EMAIL = "info@ayushpharmaeng.com";

const PHONES = [
  {
    label: "+91 93701 11116",
    href: "tel:+919370111116",
  },
  {
    label: "+91 93702 22223",
    href: "tel:+919370222223",
  },
];

/* =========================================
   EXISTING WEBSITE NAVIGATION

   Preserve the current homepage sections.
   The pending About Us page is not included.
========================================= */

const NAVIGATION = [
  {
    label: "Home",
    href: "#home",
  },
  {
    label: "About",
    href: "#about",
  },
  {
    label: "Services",
    href: "#services",
  },
  {
    label: "Our Experts",
    href: "#founder-profile-title",
  },
  {
    label: "Contact",
    href: "/contact",
  },
];

/* =========================================
   CUSTOM EDITORIAL ARROW
========================================= */

function ArrowIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M4 16H27M18 7L27 16L18 25"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* =========================================
   MASKED TYPOGRAPHY LINK

   Two identical text layers create
   a smooth editorial roll on hover.
========================================= */

function ContactLink({
  href,
  text,
  note,
}: {
  href: string;
  text: string;
  note: string;
}) {
  return (
    <a className="aurora-contact-link" href={href}>
      <span className="aurora-link-note" aria-hidden="true">
        {note}
      </span>

      <span className="aurora-link-mask">
        <span className="aurora-link-roll">
          <span>{text}</span>

          <span aria-hidden="true">{text}</span>
        </span>
      </span>
    </a>
  );
}

/* =========================================
   FOOTER COMPONENT

   Existing monumental-footer selectors
   are intentionally retained.

   The master scroll controller and
   footer-motion.ts remain compatible.
========================================= */

export default function Footer() {
  return (
    <footer
      className="monumental-footer"
      id="contact"
      aria-labelledby="footer-heading"
    >
      <div className="monumental-footer-curtain">
        {/* =================================
            CONTINUOUS AURORA GRADIENT
        ================================= */}

        <div className="aurora-gradient" aria-hidden="true" />

        {/* =================================
            TOP — THREE-COLUMN EDITORIAL GRID
        ================================= */}

        <div className="monumental-footer-top">
          {/* ===============================
              COLUMN 01 — BRAND & CONTACT
          =============================== */}

          <div className="aurora-contact-column">
            <a
              href="#home"
              className="aurora-brand"
              aria-label="Ayush Pharma and Engineering — Home"
            >
              <img src="/assets/brand/ap-white.png" alt="" draggable={false} />

              <span>
                AYUSH PHARMA
                <br />
                &amp; ENGINEERING
              </span>
            </a>

            <h2
              id="footer-heading"
              className="aurora-section-label"
              tabIndex={-1}
            >
              Contact
            </h2>

            {/* OVERSIZED CONTACT LINKS */}

            <div className="aurora-contact-links">
              <ContactLink
                href={PHONES[0].href}
                text={PHONES[0].label}
                note="Call"
              />

              <ContactLink
                href={`mailto:${EMAIL}`}
                text="EMAIL US"
                note="Write"
              />

              <ContactLink
                href="/contact"
                text="LET’S CONNECT"
                note="Enquire"
              />
            </div>
          </div>

          {/* ===============================
              COLUMN 02 — MAIN PAGES
          =============================== */}

          <nav
            className="monumental-footer-navigation"
            aria-label="Footer navigation"
          >
            <p className="aurora-section-label">(MAIN PAGES)</p>

            {NAVIGATION.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          {/* ===============================
              COLUMN 03 — OFFICE INFORMATION
          =============================== */}

          <div className="monumental-footer-location">
            <p className="aurora-section-label">(OFFICE)</p>

            <address>
              Plot No. 407, Eknathnagar,
              <br />
              Usmanpura, Chhatrapati
              <br />
              Sambhaji Nagar — 431001,
              <br />
              Maharashtra, India.
            </address>

            <p className="aurora-section-label aurora-phone-label">(PHONE)</p>

            <div className="aurora-phone-list">
              {PHONES.map((phone) => (
                <a key={phone.href} href={phone.href}>
                  {phone.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* =================================
            BOTTOM — EDITORIAL EMAIL

            Retain existing GSAP wordmark
            and subtitle animation selectors.
        ================================= */}

        <div className="monumental-footer-brand">
          {/* LARGE EMAIL WORDMARK */}

          <div className="monumental-footer-brand-mask">
            <div className="monumental-footer-wordmark">
              <a className="aurora-email" href={`mailto:${EMAIL}`}>
                <ArrowIcon />

                <span>{EMAIL.toUpperCase()}</span>
              </a>
            </div>
          </div>

          {/* ===============================
              BOTTOM RULE & COPYRIGHT
          =============================== */}

          <div className="monumental-footer-subtitle-mask">
            <div className="monumental-footer-subtitle">
              <div className="aurora-bottom-rule" aria-hidden="true" />

              <div className="monumental-footer-bottom">
                <p>
                  © {new Date().getFullYear()} Ayush Pharma &amp; Engineering.
                  All rights reserved.
                </p>

                <span>Established in 2012</span>

                <a href="#home" className="monumental-footer-back-top">
                  Back to top
                  <span aria-hidden="true">↑</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
