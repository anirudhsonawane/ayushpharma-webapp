import { useRef } from "react";

import { useAboutMotion } from "./about-motion";

import "./about-us.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   ABOUT US — EDITORIAL EXPERIENCE
   LAYERED FOUNDER PORTRAIT
========================================= */

const COMPANY_PARAGRAPHS = [
  "Precision is more than a process.",

  "Established in 2012, Ayush Pharma & Engineering brings technical expertise and a quality-driven approach to pharmaceutical validation, documentation and engineering.",

  "We specialize in airflow visualization, cleanroom validation and technical services, helping pharmaceutical organizations maintain reliable and compliant environments.",

  "Led by Anand Sonawane, our approach is built on experience, consistency, dedication and a commitment to our clients.",

  "Because in pharmaceutical engineering, every detail matters.",
];

const FOUNDER_DETAILS = [
  {
    label: "Name",
    value: "Anand Sonawane",
  },
  {
    label: "Role",
    value: "Founder",
  },
  {
    label: "Location",
    value: "Maharashtra, India",
  },
];

/* =========================================
   MONUMENTAL DISPLAY TYPOGRAPHY
========================================= */

function AboutWordmark() {
  return (
    <h2 id="about-title" className="ape-about-title" aria-label="About us">
      <svg
        className="ape-about-wordmark"
        viewBox="0 0 1000 212"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <text x="8" y="185" textLength="984" lengthAdjust="spacingAndGlyphs">
          ABOUT
        </text>
      </svg>
    </h2>
  );
}

/* =========================================
   EDITORIAL HEADLINE
========================================= */

function AboutHeadline() {
  return (
    <div className="ape-about-introduction">
      <span className="ape-about-section-label" aria-hidden="true">
        (ABOUT)
      </span>

      <h3 className="ape-about-headline">
        <span className="ape-about-headline-mask">
          <span className="ape-about-headline-line">
            What happens when experience
          </span>
        </span>

        <span className="ape-about-headline-mask">
          <span className="ape-about-headline-line">
            meets engineering precision
          </span>
        </span>

        <span className="ape-about-headline-mask">
          <span className="ape-about-headline-line">and an uncompromising</span>
        </span>

        <span className="ape-about-headline-mask">
          <span className="ape-about-headline-line">
            commitment to quality
            <span className="ape-about-accent">?</span>
          </span>
        </span>
      </h3>
    </div>
  );
}

/* =========================================
   COMPANY INTRODUCTION
========================================= */

function AboutCompanyCopy() {
  return (
    <div className="ape-about-company-copy">
      {COMPANY_PARAGRAPHS.map((paragraph, index) => (
        <div key={index} className="ape-about-paragraph-mask">
          <p
            className={
              index === 0 || index === COMPANY_PARAGRAPHS.length - 1
                ? "ape-about-paragraph ape-about-paragraph-emphasis"
                : "ape-about-paragraph"
            }
          >
            {paragraph}
          </p>
        </div>
      ))}
    </div>
  );
}

/* =========================================
   LAYERED PORTRAIT

   LAYER 01 — VENICE BLUE PAPER
   LAYER 02 — EXISTING POLAROID

   Independent scroll animation.
   Single photograph.
   No change to layout dimensions.
========================================= */

function LayeredPortrait() {
  return (
    <div className="ape-about-founder-mask">
      <div className="ape-about-portrait-stack">
        {/* BACKGROUND PAPER LAYER */}

        <div className="ape-about-portrait-paper" aria-hidden="true">
          <div className="ape-about-paper-surface" />
        </div>

        {/* FOREGROUND PHOTOGRAPH */}

        <div className="ape-about-polaroid">
          <div className="ape-about-founder-image">
            <img
              src="/assets/images/founder.png"
              alt="Anand Sonawane, founder of Ayush Pharma & Engineering"
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================
   FOUNDER — EDITORIAL PROFILE
========================================= */

function FounderProfile() {
  return (
    <figure
      id="experts"
      className="ape-about-founder"
      aria-labelledby="founder-profile-title"
    >
      <LayeredPortrait />

      {/* EXISTING HANDWRITTEN INFORMATION */}

      <figcaption className="ape-about-founder-details">
        <h3 id="founder-profile-title" className="ape-about-sr-only">
          Anand Sonawane — Founder
        </h3>

        <dl className="ape-about-detail-list">
          {FOUNDER_DETAILS.map((detail) => (
            <div key={detail.label} className="ape-about-detail-row">
              <dt className="ape-about-detail-label">{detail.label}</dt>

              <dd className="ape-about-detail-value-mask">
                <span className="ape-about-detail-value">{detail.value}</span>
              </dd>
            </div>
          ))}
        </dl>
      </figcaption>
    </figure>
  );
}

/* =========================================
   MASTER ABOUT US COMPONENT
========================================= */

export default function AboutUs() {
  const sectionRef = useRef<HTMLElement>(null);

  useAboutMotion(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="ape-about"
      aria-labelledby="about-title"
    >
      <div className="ape-about-canvas">
        <AboutWordmark />

        <AboutHeadline />

        <div className="ape-about-story">
          <AboutCompanyCopy />

          <FounderProfile />
        </div>
      </div>
    </section>
  );
}
