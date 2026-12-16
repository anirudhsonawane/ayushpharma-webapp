import "./ctcStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   MAGNETIC APERTURE CONTACT CTA
========================================= */

export default function ContactCTA() {
  return (
    <a
      className="landing-editorial-cta ctc-aperture"
      href="#contact"
      aria-label="Let’s Connect"
    >
      {/* ANIMATED LIME SURFACE */}

      <span className="ctc-surface" aria-hidden="true" />

      {/* SOIREN TYPOGRAPHY */}

      <span className="ctc-label">Let’s Connect</span>

      {/* MAGNETIC ARROW */}

      <span className="ctc-icon" aria-hidden="true">
        {/* DARK CIRCULAR ENCLOSURE */}

        <span className="ctc-disc" />

        {/* CUSTOM DIAGONAL SVG ARROW */}

        <svg viewBox="0 0 24 24" fill="none" focusable="false">
          <path
            d="M5 19L19 5M5 5H19V19"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </a>
  );
}
