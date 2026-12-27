import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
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

const WORK_CARDS = [
  {
    id: "01",
    featured: true,
    graphicLabel: "Engineering\nCleanroom\nClarity",
    title: "Built for Regulated Pharma",
    body: "Structured cleanroom validation, HD airflow visualisation, and traceable documentation designed to keep sterile operations audit-ready from day one.",
    icon: "shield",
  },
  {
    id: "02",
    featured: false,
    title: "First-Air\nPrecision",
    body: "Clear verification of unidirectional airflow protecting critical product exposure zones at rest and in dynamic operation.",
    icon: "wind",
  },
  {
    id: "03",
    featured: false,
    title: "Audit-Ready\nDocumentation",
    body: "Traceable protocols, risk assessments, and structured video evidence compiled for smooth regulatory inspections.",
    icon: "doc",
  },
  {
    id: "04",
    featured: false,
    title: "Disciplined\nExecution",
    body: "On-schedule field testing with calibrated instrumentation and minimal disruption to active manufacturing lines.",
    icon: "clock",
  },
  {
    id: "05",
    featured: false,
    title: "Engineering\nIntegrity",
    body: "Led hands-on by Founder Anand Sonawane with transparent reporting and practical remediation guidance.",
    icon: "check",
  },
] as const;

type WorkIconName = (typeof WORK_CARDS)[number]["icon"];

function WorkCardIcon({ name }: { name: WorkIconName }) {
  switch (name) {
    case "wind":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M2.5 7.5h10.2a2.1 2.1 0 1 0-1.9-3M2.5 10.5h12.6a2.3 2.3 0 1 1-2.1 3.3M2.5 13.5h5.2a1.8 1.8 0 1 1-1.6 2.6"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "doc":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M6 3.5h5.5L15 7v9.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 3.5V7H15M7.5 10.5h5M7.5 13.5h3.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "clock":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle
            cx="10"
            cy="10"
            r="6.75"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M10 6.2v4l2.7 1.7"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "check":
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 2.75 15.8 5v4.6c0 3.7-2.45 6.35-5.8 7.65-3.35-1.3-5.8-3.95-5.8-7.65V5L10 2.75Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="m7.4 10.1 1.75 1.75 3.65-3.7"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 3.2 15.5 6.3v7.4L10 16.8l-5.5-3.1V6.3L10 3.2Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="10" r="1.8" fill="currentColor" />
        </svg>
      );
  }
}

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
  const workTrackRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<ReturnType<
    typeof playAboutRouteTransition
  > | null>(null);

  const visibleRef = useRef(isAboutRoute());
  const busyRef = useRef(false);

  const [isOpen, setIsOpen] = useState(isAboutRoute);
  const [activeSlide, setActiveSlide] = useState(0);

  useAboutUsPageMotion(pageRef, isOpen);

  function scrollWorkTo(index: number) {
    const track = workTrackRef.current;
    if (!track) return;

    const clamped = Math.max(0, Math.min(index, WORK_CARDS.length - 1));
    const card = track.children.item(clamped) as HTMLElement | null;
    if (!card) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetLeft = Math.min(Math.max(0, card.offsetLeft - 4), maxScroll);

    setActiveSlide(clamped);
    track.scrollTo({
      left: targetLeft,
      behavior: prefersAboutReducedMotion() ? "auto" : "smooth",
    });
  }

  function handleWorkScroll() {
    const track = workTrackRef.current;
    if (!track) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 2) {
      setActiveSlide(0);
      return;
    }

    if (track.scrollLeft >= maxScroll - 8) {
      setActiveSlide(WORK_CARDS.length - 1);
      return;
    }

    let nearest = 0;
    let minDist = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((child, idx) => {
      const el = child as HTMLElement;
      const dist = Math.abs(el.offsetLeft - track.scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        nearest = idx;
      }
    });

    setActiveSlide(nearest);
  }

  function handleWorkKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollWorkTo(activeSlide + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollWorkTo(activeSlide - 1);
    }
  }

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

        {/* Story & Layered Founder Portrait */}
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

        {/* How We Work — Interactive Editorial Carousel */}
        <section
          className="aup-section aup-hww"
          aria-labelledby="aup-hww-title"
        >
          <svg
            className="aup-hww-rings"
            viewBox="0 0 420 420"
            fill="none"
            aria-hidden="true"
          >
            {Array.from({ length: 14 }).map((_, i) => (
              <circle
                key={i}
                cx="280"
                cy="180"
                r={52 + i * 11}
                stroke="currentColor"
                strokeWidth="0.7"
                strokeDasharray="2 5"
              />
            ))}
          </svg>

          <div className="aup-hww-head">
            <h2 id="aup-hww-title" className="aup-hww-title">
              How We Work
              <span className="aup-hww-title-arrow" aria-hidden="true">
                ↴
              </span>
            </h2>
          </div>

          <div className="aup-hww-layout">
            {/* Left Fixed Rail */}
            <aside className="aup-hww-rail">
              <a
                href="/assets/images/iso-certificate.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="aup-hww-pill"
              >
                <span>ISO Certificate</span>
                <span aria-hidden="true">↗</span>
              </a>

              <div className="aup-hww-rail-bottom">
                <p className="aup-hww-caption">
                  Validation, testing, and documentation built for inspection
                  readiness.
                </p>

                <div
                  className="aup-hww-arrows"
                  role="group"
                  aria-label="Scroll How We Work cards"
                >
                  <button
                    type="button"
                    className="aup-hww-arrow"
                    onClick={() => scrollWorkTo(activeSlide - 1)}
                    disabled={activeSlide === 0}
                    aria-label="Previous card"
                  >
                    <span aria-hidden="true">←</span>
                  </button>
                  <button
                    type="button"
                    className="aup-hww-arrow"
                    onClick={() => scrollWorkTo(activeSlide + 1)}
                    disabled={activeSlide === WORK_CARDS.length - 1}
                    aria-label="Next card"
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </aside>

            {/* Right Horizontal Snap Card Track */}
            <div className="aup-hww-track-wrap">
              <div
                ref={workTrackRef}
                className="aup-hww-track"
                onScroll={handleWorkScroll}
                onKeyDown={handleWorkKeyDown}
                role="region"
                aria-label="How we work principles"
                tabIndex={0}
              >
                {WORK_CARDS.map((card, idx) =>
                  card.featured ? (
                    <article
                      key={card.id}
                      className={`aup-hww-card aup-hww-card--featured${
                        activeSlide === idx ? " is-active" : ""
                      }`}
                      onClick={() => scrollWorkTo(idx)}
                    >
                      <span className="aup-hww-notch-badge" aria-hidden="true">
                        <WorkCardIcon name={card.icon} />
                      </span>

                      <div className="aup-hww-visual" aria-hidden="true">
                        <div className="aup-hww-visual-grid" />
                        <span className="aup-hww-cube aup-hww-cube--1" />
                        <span className="aup-hww-cube aup-hww-cube--2" />
                        <span className="aup-hww-cube aup-hww-cube--3" />
                        <p className="aup-hww-visual-text">
                          {card.graphicLabel}
                        </p>
                      </div>

                      <div className="aup-hww-card-body">
                        <span className="aup-hww-dash" aria-hidden="true" />
                        <p>{card.body}</p>
                      </div>
                    </article>
                  ) : (
                    <article
                      key={card.id}
                      className={`aup-hww-card${
                        activeSlide === idx ? " is-active" : ""
                      }`}
                      onClick={() => scrollWorkTo(idx)}
                    >
                      <h3 className="aup-hww-card-title">{card.title}</h3>

                      <div className="aup-hww-card-body">
                        <span className="aup-hww-dash" aria-hidden="true" />
                        <p>{card.body}</p>
                        <span className="aup-hww-icon-chip" aria-hidden="true">
                          <WorkCardIcon name={card.icon} />
                        </span>
                      </div>
                    </article>
                  ),
                )}
              </div>

              <div className="aup-hww-progress" aria-label="Card progress">
                {WORK_CARDS.map((card, idx) => (
                  <button
                    key={card.id}
                    type="button"
                    className={`aup-hww-segment${
                      activeSlide === idx ? " is-active" : ""
                    }`}
                    onClick={() => scrollWorkTo(idx)}
                    aria-label={`Go to card ${idx + 1}: ${card.title.replace("\n", " ")}`}
                    aria-current={activeSlide === idx ? "true" : undefined}
                  />
                ))}
              </div>
            </div>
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
