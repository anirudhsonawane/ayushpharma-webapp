import { useLayoutEffect, useRef } from "react";

import { initializeFooterMotion } from "./footer-motion";

import "./footerStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   THE MONUMENTAL WORDMARK
========================================= */

const FOOTER_CONTENT = {
  eyebrow: "THE NEXT STEP IS YOURS.",

  headline: ["Let's engineer", "what's next."],

  company: "AYUSH",

  subtitle: "PHARMA & ENGINEERING",

  location: "Maharashtra, India",

  email: "anirudhdigital@gmail.com",
};

const NAVIGATION = [
  { label: "About us", href: "#about" },
  { label: "Our services", href: "#services" },
  { label: "Our experts", href: "#founder-profile-title" },
  { label: "Contact us", href: "#contact" },
];

/* =========================================
   ARROW ICON
========================================= */

function ArrowIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M7 25L25 7M7 7H25V25"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* =========================================
   FOOTER COMPONENT
========================================= */

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const footer = footerRef.current;

    if (!footer) return;

    return initializeFooterMotion(footer);
  }, []);

  return (
    <footer
      ref={footerRef}
      className="monumental-footer"
      id="contact"
      data-native-scroll
      aria-labelledby="footer-heading"
    >
      <div className="monumental-footer-curtain">
        {/* TOP — CONTACT CTA */}

        <div className="monumental-footer-top">
          <div className="monumental-footer-copy">
            <p className="monumental-footer-eyebrow">
              {FOOTER_CONTENT.eyebrow}
            </p>

            <h2 id="footer-heading" className="monumental-footer-heading">
              {FOOTER_CONTENT.headline.map((line) => (
                <span key={line} className="monumental-footer-heading-mask">
                  <span className="monumental-footer-heading-line">{line}</span>
                </span>
              ))}
            </h2>
          </div>

          <a
            href={`mailto:${FOOTER_CONTENT.email}`}
            className="monumental-footer-cta"
            aria-label="Contact Ayush Pharma and Engineering"
          >
            <ArrowIcon />
          </a>
        </div>

        {/* MIDDLE — NAVIGATION */}

        <div className="monumental-footer-information">
          <nav
            className="monumental-footer-navigation"
            aria-label="Footer navigation"
          >
            {NAVIGATION.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="monumental-footer-location">
            <span>{FOOTER_CONTENT.location}</span>

            <a href={`mailto:${FOOTER_CONTENT.email}`}>
              {FOOTER_CONTENT.email}
            </a>
          </div>
        </div>

        {/* MONUMENTAL WORDMARK */}

        <div
          className="monumental-footer-brand"
          role="img"
          aria-label="AYUSH Pharma and Engineering"
        >
          <div className="monumental-footer-brand-mask">
            <div className="monumental-footer-wordmark">
              <svg
                viewBox="0 0 1000 220"
                preserveAspectRatio="xMidYMid meet"
                aria-hidden="true"
                focusable="false"
              >
                <text
                  x="0"
                  y="205"
                  textLength="1000"
                  lengthAdjust="spacingAndGlyphs"
                >
                  {FOOTER_CONTENT.company}
                </text>
              </svg>
            </div>
          </div>

          <div className="monumental-footer-subtitle-mask">
            <div className="monumental-footer-subtitle">
              <svg viewBox="0 0 1000 32" aria-hidden="true" focusable="false">
                <text
                  x="0"
                  y="25"
                  textLength="1000"
                  lengthAdjust="spacingAndGlyphs"
                >
                  {FOOTER_CONTENT.subtitle}
                </text>
              </svg>
            </div>
          </div>
        </div>

        {/* BOTTOM — COPYRIGHT */}

        <div className="monumental-footer-bottom">
          <p>
            © {new Date().getFullYear()} Ayush Pharma &amp; Engineering. All
            rights reserved.
          </p>

          <a href="#home" className="monumental-footer-back-top">
            Back to top
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
