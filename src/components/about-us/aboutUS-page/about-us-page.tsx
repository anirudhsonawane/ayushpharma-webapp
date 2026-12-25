import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  playAboutRouteTransition,
  resetAboutRouteTransition,
  prefersAboutReducedMotion,
  type AboutDestination,
} from "./about-us-route-motion";
import { useAboutUsPageMotion } from "./about-us-page-motion";

import "./about-us-page.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   ABOUT US — FULL PAGE (/about)
   Option 1: Editorial Curtain Transition
   Event: window "ayush:open-about"
========================================= */

const HOME_ROUTE = "/";
const ABOUT_ROUTE = "/about";

const HOME_TITLE = "Ayush Pharma & Engineering";
const ABOUT_TITLE = "About Us | Ayush Pharma & Engineering";

export const ABOUT_NAVIGATION_EVENT = "ayush:open-about";
const CONTACT_NAVIGATION_EVENT = "ayush:open-contact";

const MILESTONES = [
  {
    year: "2012",
    title: "Founded in Maharashtra",
    body: "Started Ayush Pharma & Engineering with a focused mission: dependable airflow visualisation and technical validation support.",
  },
  {
    year: "2016",
    title: "Cleanroom Expansion",
    body: "Expanded field capabilities to cover HEPA filter integrity, velocity, differential pressure, and particle count qualification.",
  },
  {
    year: "2020",
    title: "Annex 1 Readiness",
    body: "Adopted structured HD airflow visualization documentation and media fill intervention support for regulated sterile lines.",
  },
  {
    year: "2026",
    title: "Trusted Validation Partner",
    body: "Supporting pharmaceutical facilities across India with audit-ready GxP documentation, testing, and technical consultancy.",
  },
];

const PILLARS = [
  {
    id: "01",
    title: "First-Air Precision",
    body: "Clear verification of unidirectional airflow protecting critical product exposure zones at rest and in operation.",
  },
  {
    id: "02",
    title: "Audit-Ready Documentation",
    body: "Traceable protocols, risk assessments, and structured video reports built for smooth regulatory inspections.",
  },
  {
    id: "03",
    title: "Disciplined Execution",
    body: "On-schedule field testing with calibrated instrumentation and minimal disruption to active manufacturing.",
  },
  {
    id: "04",
    title: "Engineering Integrity",
    body: "Led hands-on by Founder Anand Sonawane with transparent reporting and practical remediation guidance.",
  },
];

const STANDARDS = [
  "ISO 14644-3",
  "EU GMP Annex 1",
  "US FDA Guidance",
  "WHO GMP",
];

const INK_STATEMENT_WORDS =
  "Precision is more than a process. Since 2012, we engineer inspection-ready cleanrooms and airflow clarity for India’s regulated pharmaceutical facilities.".split(
    " ",
  );

function isAboutRoute() {
  return window.location.pathname.replace(/\/+$/, "") === ABOUT_ROUTE;
}

function setWebsiteInert(inert: boolean) {
  const website = document.getElementById("website");
  if (website) {
    website.inert = inert;
  }
}

export default function AboutUsPage() {
  const pageRef = useRef<HTMLElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<ReturnType<
    typeof playAboutRouteTransition
  > | null>(null);

  const visibleRef = useRef(isAboutRoute());
  const busyRef = useRef(false);

  const [isOpen, setIsOpen] = useState(isAboutRoute);

  useAboutUsPageMotion(pageRef, isOpen);

  function transitionTo(destination: AboutDestination, pushHistory = true) {
    if (busyRef.current) return;

    const wantOpen = destination === "about";
    if (visibleRef.current === wantOpen) return;

    const targetUrl = wantOpen ? ABOUT_ROUTE : HOME_ROUTE;
    const targetTitle = wantOpen ? ABOUT_TITLE : HOME_TITLE;

    const applyState = () => {
      visibleRef.current = wantOpen;
      setIsOpen(wantOpen);
      setWebsiteInert(wantOpen);
      document.title = targetTitle;

      if (pushHistory) {
        window.history.pushState(
          { ...(window.history.state ?? {}), __ayushAbout: wantOpen },
          "",
          targetUrl,
        );
      }

      if (wantOpen && pageRef.current) {
        pageRef.current.scrollTop = 0;
      }
    };

    const finishFocus = () => {
      if (wantOpen) {
        headingRef.current?.focus({ preventScroll: true });
      } else {
        triggerRef.current?.focus({ preventScroll: true });
      }
    };

    const curtain = curtainRef.current;

    if (!curtain || prefersAboutReducedMotion()) {
      applyState();
      finishFocus();
      return;
    }

    busyRef.current = true;

    timelineRef.current?.kill();
    timelineRef.current = playAboutRouteTransition(curtain, {
      destination,
      onExchange: applyState,
      onComplete: () => {
        busyRef.current = false;
        timelineRef.current = null;
        finishFocus();
      },
    });
  }

  function openContactFromAbout() {
    if (busyRef.current) return;

    // Close /about cleanly and hand off to existing Contact curtain
    visibleRef.current = false;
    setIsOpen(false);
    setWebsiteInert(false);

    window.dispatchEvent(
      new CustomEvent(CONTACT_NAVIGATION_EVENT, {
        cancelable: true,
        detail: { inputMode: "pointer" },
      }),
    );
  }

  // Initial direct /about load & popstate sync
  useEffect(() => {
    if (isAboutRoute()) {
      setWebsiteInert(true);
      document.title = ABOUT_TITLE;
    }

    const handleOpenEvent = (event: Event) => {
      const custom = event as CustomEvent<{ trigger?: HTMLElement }>;
      if (custom.detail?.trigger) {
        triggerRef.current = custom.detail.trigger;
      }
      event.preventDefault();
      transitionTo("about", true);
    };

    const handlePopState = () => {
      const onAbout = isAboutRoute();
      if (onAbout !== visibleRef.current) {
        transitionTo(onAbout ? "about" : "home", false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && visibleRef.current && !busyRef.current) {
        transitionTo("home", true);
      }
    };

    window.addEventListener(ABOUT_NAVIGATION_EVENT, handleOpenEvent);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(ABOUT_NAVIGATION_EVENT, handleOpenEvent);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("keydown", handleKeyDown);
      timelineRef.current?.kill();
      if (curtainRef.current) {
        resetAboutRouteTransition(curtainRef.current);
      }
      setWebsiteInert(false);
    };
  }, []);

  return createPortal(
    <>
      <section
        ref={pageRef}
        id="ayush-about-page"
        className="aup-page"
        aria-label="About Ayush Pharma and Engineering"
        hidden={!isOpen}
      >
        {/* Sticky Editorial Nav */}
        <header className="aup-nav">
          <button
            type="button"
            className="aup-nav-home"
            onClick={() => transitionTo("home", true)}
          >
            <span aria-hidden="true">←</span>
            <span>HOME</span>
          </button>

          <span className="aup-nav-brand">AYUSH PHARMA &amp; ENGINEERING</span>

          <nav className="aup-nav-links" aria-label="About page navigation">
            <span className="aup-nav-active" aria-current="page">
              <span className="aup-nav-dot" aria-hidden="true" />
              <span>ABOUT</span>
            </span>

            <a
              href="/#services"
              className="aup-nav-link aup-nav-link--hide-sm"
              onClick={(event) => {
                event.preventDefault();
                transitionTo("home", true);
                window.setTimeout(() => {
                  document
                    .getElementById("services")
                    ?.scrollIntoView({ behavior: "smooth" });
                }, 620);
              }}
            >
              SERVICES
            </a>

            <button
              type="button"
              className="aup-nav-link"
              onClick={openContactFromAbout}
            >
              CONTACT
            </button>
          </nav>
        </header>

        {/* Hero Band */}
        <div className="aup-hero">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="aup-wordmark"
            aria-label="About Ayush Pharma and Engineering"
          >
            ABOUT
          </h1>

          <div className="aup-hero-grid">
            <p className="aup-eyebrow">(EST. 2012 · INDIA)</p>

            <p className="aup-headline">
              What happens when experience meets <em>engineering precision</em>{" "}
              and an uncompromising commitment to quality
              <span className="aup-headline-dot">?</span>
            </p>
          </div>
        </div>

        {/* Scrubbed Word-by-Word Ink Fill Statement */}
        <section className="aup-ink-band" aria-label="Our commitment">
          <p className="aup-eyebrow">(OUR COMMITMENT)</p>
          <p className="aup-ink-statement">
            {INK_STATEMENT_WORDS.map((word, index) => (
              <span key={`${word}-${index}`} className="aup-ink-word">
                {word}
              </span>
            ))}
          </p>
        </section>

        {/* Story & Layered Founder Portrait */}
        <div className="aup-story">
          <div className="aup-copy">
            <p className="aup-copy-lead">Precision is more than a process.</p>

            <p>
              Established in 2012 in Chhatrapati Sambhaji Nagar, Maharashtra,
              Ayush Pharma &amp; Engineering brings technical expertise and a
              quality-driven approach to pharmaceutical validation,
              documentation, and engineering.
            </p>

            <p>
              We specialize in airflow visualisation, aseptic process
              simulation, cleanroom validation, airflow testing, and technical
              consultancy — helping pharmaceutical organizations maintain
              reliable, inspection-ready environments.
            </p>

            <p>
              Led by Founder Anand Sonawane, our approach is built on field
              experience, consistency, dedication, and accountability on every
              site.
            </p>

            <div className="aup-stats" aria-label="Company highlights">
              <div className="aup-stat-card">
                <span className="aup-stat-value">12+</span>
                <span className="aup-stat-label">Years of experience</span>
              </div>
              <div className="aup-stat-card">
                <span className="aup-stat-value">05</span>
                <span className="aup-stat-label">Core disciplines</span>
              </div>
              <div className="aup-stat-card">
                <span className="aup-stat-value">2012</span>
                <span className="aup-stat-label">Established in</span>
              </div>
            </div>
          </div>

          <figure className="aup-founder">
            <div className="aup-portrait-stack">
              <div className="aup-portrait-paper" aria-hidden="true" />
              <div className="aup-polaroid">
                <div className="aup-polaroid-img">
                  <img
                    src="/assets/images/founder.png"
                    alt="Anand Sonawane, founder of Ayush Pharma & Engineering"
                    loading="eager"
                    decoding="async"
                    draggable={false}
                  />
                </div>
                <p className="aup-polaroid-caption">Anand Sonawane · Founder</p>
              </div>
            </div>

            <dl className="aup-founder-meta">
              <div className="aup-founder-row">
                <dt>Name</dt>
                <dd>Anand Sonawane</dd>
              </div>
              <div className="aup-founder-row">
                <dt>Role</dt>
                <dd>Founder</dd>
              </div>
              <div className="aup-founder-row">
                <dt>Location</dt>
                <dd>Maharashtra, India</dd>
              </div>
            </dl>
          </figure>
        </div>

        {/* Milestone Timeline */}
        <section
          className="aup-section aup-section--alt"
          aria-labelledby="aup-journey-title"
        >
          <div className="aup-section-head">
            <div>
              <p className="aup-eyebrow">(OUR JOURNEY)</p>
              <h2 id="aup-journey-title" className="aup-section-title">
                Over a decade of technical discipline.
              </h2>
            </div>
          </div>

          <div className="aup-timeline">
            {MILESTONES.map((item) => (
              <article key={item.year} className="aup-milestone">
                <span className="aup-milestone-year">{item.year}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Pillars & Standards */}
        <section className="aup-section" aria-labelledby="aup-standards-title">
          <div className="aup-section-head">
            <div>
              <p className="aup-eyebrow">(HOW WE WORK)</p>
              <h2 id="aup-standards-title" className="aup-section-title">
                Built around global GMP compliance.
              </h2>
            </div>
          </div>

          <div className="aup-pillars">
            {PILLARS.map((pillar) => (
              <article key={pillar.id} className="aup-pillar">
                <span className="aup-pillar-index">[{pillar.id}]</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>

          <div
            className="aup-standards"
            aria-label="Standards and certifications"
          >
            {STANDARDS.map((std) => (
              <span key={std} className="aup-chip">
                {std}
              </span>
            ))}

            <a
              href="/assets/images/iso-certificate.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="aup-cert-link"
            >
              <span>View ISO Certificate</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        {/* Bottom CTA Band */}
        <div className="aup-cta-band">
          <div>
            <p className="aup-cta-eyebrow">Next Step</p>
            <h2 className="aup-cta-title">
              Need validation support for your facility?
            </h2>
          </div>

          <div className="aup-cta-actions">
            <button
              type="button"
              className="aup-btn-ghost"
              onClick={() => transitionTo("home", true)}
            >
              ← Back Home
            </button>

            <button
              type="button"
              className="aup-btn-lime"
              onClick={openContactFromAbout}
            >
              <span>Let’s Connect</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </section>

      {/* Option 1 — Editorial Curtain Overlay */}
      <div
        ref={curtainRef}
        className="aup-transition"
        data-destination="about"
        aria-hidden="true"
      >
        <div className="aup-curtain-header">
          <div className="aup-curtain-brand">
            <img
              src="/assets/brand/ap-white.svg"
              alt=""
              className="aup-curtain-logo"
              draggable={false}
            />
            <span className="aup-curtain-divider" />
            <div className="aup-curtain-wordmark">
              <span className="aup-curtain-name">Ayush</span>
              <span className="aup-curtain-sub">Pharma &amp; Engineering</span>
            </div>
          </div>

          <div className="aup-curtain-status">
            <span className="aup-curtain-dot" />
            <span>TRANSITION</span>
          </div>
        </div>

        <div className="aup-transition-mask">
          <span className="aup-transition-word" data-about-word="about">
            ABOUT
          </span>
          <span className="aup-transition-word" data-about-word="home">
            HOME
          </span>
        </div>
      </div>
    </>,
    document.body,
  );
}
