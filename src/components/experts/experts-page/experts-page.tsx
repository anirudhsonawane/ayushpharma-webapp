import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  playExpertsRouteTransition,
  resetExpertsRouteTransition,
  prefersExpertsReducedMotion,
  type ExpertsDestination,
} from "./experts-route-motion";
import { useExpertsPageMotion } from "./experts-page-motion";

import "./experts-page.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   OUR EXPERTS — FULL PAGE (/experts)
   Swiss Asymmetric Founder Monograph
   Event: window "ayush:open-experts"
========================================= */

const HOME_ROUTE = "/";
const EXPERTS_ROUTE = "/experts";

const HOME_TITLE = "Ayush Pharma & Engineering";
const EXPERTS_TITLE = "Our Experts | Ayush Pharma & Engineering";

export const EXPERTS_NAVIGATION_EVENT = "ayush:open-experts";
const ABOUT_NAVIGATION_EVENT = "ayush:open-about";
const SERVICES_NAVIGATION_EVENT = "ayush:open-services";
const CONTACT_NAVIGATION_EVENT = "ayush:open-contact";

const DISCIPLINES = [
  "Airflow Visualisation",
  "Aseptic Process (Media Fill)",
  "Pure Steam & Gas Sampling",
  "CSV, PLC, Thermal & HVAC",
] as const;

const SELECTED_DISCIPLINES = [
  {
    id: "01",
    title: "Airflow Visualisation",
    tag: "EU GMP Annex 1",
    image: "/assets/images/services/airflow-visualisation.webp",
    alt: "Airflow visualisation smoke study in a pharmaceutical cleanroom",
    featured: true,
  },
  {
    id: "02",
    title: "HVAC & Thermal Validation",
    tag: "EN 285 · ASHRAE",
    image: "/assets/images/services/cleanroom-validation.webp",
    alt: "Pharmaceutical cleanroom validation environment",
    featured: true,
  },
  {
    id: "03",
    title: "Aseptic Process",
    tag: "Media Fill · FDA",
    image: "/assets/images/services/aseptic-process.webp",
    alt: "Pharmaceutical aseptic manufacturing line simulation",
    featured: false,
  },
  {
    id: "04",
    title: "Pure Steam & Gas Sampling",
    tag: "HTM 2010 · ISO 8573",
    image: "/assets/images/services/airflow-testing.webp",
    alt: "Airflow, pure steam and gas testing instrumentation",
    featured: false,
  },
  {
    id: "05",
    title: "CSV & PLC Validation",
    tag: "21 CFR Part 11",
    image: "/assets/images/services/technical-consultancy.webp",
    alt: "Technical specialists reviewing pharmaceutical CSV and GxP documentation",
    featured: false,
  },
] as const;

const FIELD_CAPABILITIES = [
  {
    id: "01",
    role: "Founder & Principal Review",
    scope:
      "Anand Uttam Sonawane leads Ayush Pharma & Engineering with over 18 years of combined team experience across validation strategy, critical smoke studies, and regulatory audit support.",
  },
  {
    id: "02",
    role: "Airflow & Media Fill Crew",
    scope:
      "Specialists executing dynamic/static smoke studies and aseptic process simulations using professional multi-angle videography and on-site review.",
  },
  {
    id: "03",
    role: "CQV, HVAC & Thermal Engineers",
    scope:
      "Hands-on teams executing HVAC validation, Autoclave/DHS/Tunnel/Lyophilizer thermal mapping, pure steam testing, and compressed air / N2 sampling.",
  },
  {
    id: "04",
    role: "CSV, QMS & Audit Support",
    scope:
      "21 CFR Part 11 / EU GMP Annex 11 validation, complete raw & final documentation handover, and ongoing support during regulatory inspections.",
  },
] as const;

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 6h8M6.5 2.5 10 6l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 9.5 9.5 2.5M4.5 2.5h5v5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function isExpertsRoute() {
  return window.location.pathname.replace(/\/+$/, "") === EXPERTS_ROUTE;
}

function setWebsiteInert(inert: boolean) {
  const website = document.getElementById("website");
  const root = document.getElementById("root");
  if (website) {
    website.inert = inert;
  }
  if (!inert && root) {
    root.inert = false;
  }
}

export default function ExpertsPage() {
  const pageRef = useRef<HTMLElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<ReturnType<typeof playExpertsRouteTransition> | null>(
    null,
  );

  const visibleRef = useRef(isExpertsRoute());
  const busyRef = useRef(false);

  const [isOpen, setIsOpen] = useState(isExpertsRoute);

  useExpertsPageMotion(pageRef, isOpen);

  function transitionTo(destination: ExpertsDestination, pushHistory = true) {
    if (busyRef.current) return;

    const wantOpen = destination === "experts";
    if (visibleRef.current === wantOpen) return;

    const targetUrl = wantOpen ? EXPERTS_ROUTE : HOME_ROUTE;
    const targetTitle = wantOpen ? EXPERTS_TITLE : HOME_TITLE;

    const applyState = () => {
      visibleRef.current = wantOpen;
      setIsOpen(wantOpen);
      setWebsiteInert(wantOpen);
      document.title = targetTitle;

      if (wantOpen) {
        window.dispatchEvent(
          new CustomEvent("ayush:route-exchange", {
            detail: { active: "experts" },
          }),
        );
      }

      if (pushHistory) {
        window.history.pushState(
          { ...(window.history.state ?? {}), __ayushExperts: wantOpen },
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

    if (!curtain || prefersExpertsReducedMotion()) {
      applyState();
      finishFocus();
      return;
    }

    busyRef.current = true;

    timelineRef.current?.kill();
    timelineRef.current = playExpertsRouteTransition(curtain, {
      destination,
      onExchange: applyState,
      onComplete: () => {
        busyRef.current = false;
        timelineRef.current = null;
        finishFocus();
      },
    });
  }

  function handoffTo(eventName: string) {
    if (busyRef.current) return;

    // Keep /experts mounted behind the incoming curtain
    // so the Home screen never flashes during the wipe.
    window.dispatchEvent(
      new CustomEvent(eventName, {
        cancelable: true,
        detail: { inputMode: "pointer" },
      }),
    );
  }

  useEffect(() => {
    if (isExpertsRoute()) {
      setWebsiteInert(true);
      document.title = EXPERTS_TITLE;
    }

    const handleOpenEvent = (event: Event) => {
      const custom = event as CustomEvent<{ trigger?: HTMLElement }>;
      if (custom.detail?.trigger) {
        triggerRef.current = custom.detail.trigger;
      }
      event.preventDefault();
      transitionTo("experts", true);
    };

    const handlePopState = () => {
      const onExperts = isExpertsRoute();
      if (onExperts !== visibleRef.current) {
        transitionTo(onExperts ? "experts" : "home", false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && visibleRef.current && !busyRef.current) {
        transitionTo("home", true);
      }
    };

    const handleRouteExchange = (event: Event) => {
      const custom = event as CustomEvent<{ active?: string }>;
      if (custom.detail?.active !== "experts" && visibleRef.current) {
        visibleRef.current = false;
        setIsOpen(false);
      }
    };

    window.addEventListener(EXPERTS_NAVIGATION_EVENT, handleOpenEvent);
    window.addEventListener("ayush:route-exchange", handleRouteExchange);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(EXPERTS_NAVIGATION_EVENT, handleOpenEvent);
      window.removeEventListener("ayush:route-exchange", handleRouteExchange);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("keydown", handleKeyDown);
      timelineRef.current?.kill();
      if (curtainRef.current) {
        resetExpertsRouteTransition(curtainRef.current);
      }
      setWebsiteInert(false);
    };
  }, []);

  return createPortal(
    <>
      <section
        ref={pageRef}
        id="ayush-experts-page"
        className="exp-page"
        aria-label="Our Experts — Anand Sonawane, Founder of Ayush Pharma and Engineering"
        hidden={!isOpen}
      >
        {/* Minimal Unified Header (matches Contact / About / Services) */}
        <header className="exp-nav">
          <button
            type="button"
            className="exp-nav-home"
            onClick={() => transitionTo("home", true)}
          >
            HOME
          </button>

          <span className="exp-nav-brand">AYUSH PHARMA &amp; ENGINEERING</span>

          <div className="exp-nav-end">
            <button
              type="button"
              className="exp-kinetic-switch"
              onClick={() => handoffTo(CONTACT_NAVIGATION_EVENT)}
              aria-label="Go to Contact"
            >
              <span className="exp-kinetic-symbol" aria-hidden="true">
                <span className="exp-kinetic-dot" />
                <span className="exp-kinetic-cross">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 5L19 19M19 5L5 19"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>

              <span className="exp-kinetic-mask" aria-hidden="true">
                <span className="exp-kinetic-primary">OUR EXPERTS</span>
                <span className="exp-kinetic-secondary">CONTACT</span>
              </span>
            </button>
          </div>
        </header>

        {/* 01. Swiss Asymmetric Founder Hero */}
        <section className="exp-hero" aria-label="Founder profile">
          <div className="exp-intro-row">
            <p className="exp-label">(Intro)</p>

            <p className="exp-intro-copy">
              Founder of Ayush Pharma &amp; Engineering (ISO 9001:2015
              certified). Over 18 years of combined experience in CQV, airflow
              visualisation, and GxP compliance across Maharashtra, Telangana,
              Madhya Pradesh, and Gujarat.
            </p>
          </div>

          <div className="exp-hero-spread">
            <div className="exp-hero-left">
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="exp-name"
                aria-label="Anand Sonawane, Founder"
              >
                <span className="exp-name-mask">
                  <span className="exp-name-line">Anand</span>
                </span>
                <span className="exp-name-mask">
                  <span className="exp-name-line">
                    <span>Sonawane</span>
                    <span className="exp-name-sup" aria-label="Established 2012">
                      ’12
                    </span>
                  </span>
                </span>
              </h1>

              <div className="exp-facts" aria-label="Founder details">
                <div className="exp-fact-col">
                  <p className="exp-fact-label">Expertise in</p>
                  {DISCIPLINES.map((item) => (
                    <p key={item} className="exp-fact-item">
                      {item}
                    </p>
                  ))}
                </div>

                <div className="exp-fact-col">
                  <p className="exp-fact-label">Based in</p>
                  <p className="exp-fact-item">Chhatrapati Sambhaji Nagar,</p>
                  <p className="exp-fact-item">Maharashtra, India</p>
                </div>

                <div className="exp-fact-col">
                  <p className="exp-fact-label">Forming</p>
                  <p className="exp-fact-item exp-status">
                    <span className="exp-status-dot" aria-hidden="true" />
                    <span>Founder at Anirudh Digital Studio</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="exp-hero-right">
              <div className="exp-portrait-frame">
                <img
                  className="exp-portrait-img"
                  src="/assets/images/founder.png"
                  alt="Anand Sonawane, Founder of Ayush Pharma and Engineering"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 02. Editorial About Statement */}
        <section className="exp-about-band" aria-label="Leadership philosophy">
          <p className="exp-label">(About)</p>

          <div className="exp-about-content">
            <p className="exp-statement">
              Over 18 years of combined experience taught us that compliance is
              a set of decisions teams can repeat. Every smoke study, CQV
              protocol, and audit response carries direct senior review and{" "}
              <span className="exp-statement-accent">precision.</span>
            </p>

            <button
              type="button"
              className="exp-text-link"
              onClick={() => handoffTo(ABOUT_NAVIGATION_EVENT)}
            >
              <span>About Ayush Pharma</span>
              <ArrowRight className="exp-text-link-arrow" />
            </button>
          </div>
        </section>

        {/* 03. Selected Disciplines (Work that holds up under audit) */}
        <section className="exp-work-band" aria-label="Core disciplines">
          <div className="exp-work-head">
            <p className="exp-label">(Core disciplines)</p>

            <h2 className="exp-work-title">
              Work that holds
              <br />
              up under audit
            </h2>

            <button
              type="button"
              className="exp-text-link exp-work-all"
              onClick={() => handoffTo(SERVICES_NAVIGATION_EVENT)}
            >
              <span>All services</span>
              <ArrowRight className="exp-text-link-arrow" />
            </button>
          </div>

          <div className="exp-work-grid">
            {SELECTED_DISCIPLINES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`exp-work-card ${
                  item.featured
                    ? "exp-work-card--featured"
                    : "exp-work-card--secondary"
                }`}
                onClick={() => handoffTo(SERVICES_NAVIGATION_EVENT)}
              >
                <div className="exp-work-media">
                  <img
                    className="exp-work-img"
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </div>
                <div className="exp-work-meta">
                  <span className="exp-work-meta-left">
                    <span className="exp-work-idx">{item.id}</span>
                    <span className="exp-work-name">{item.title}</span>
                  </span>
                  <span className="exp-work-tag">{item.tag}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 04. Specialist Field Team Ledger */}
        <section className="exp-ledger-band" aria-label="Field team capabilities">
          <div className="exp-ledger-aside">
            <p className="exp-label">(Our team)</p>
            <p className="exp-ledger-note">
              Every engagement combines founder oversight with dedicated field
              validation specialists.
            </p>
          </div>

          <div className="exp-ledger-list">
            {FIELD_CAPABILITIES.map((row) => (
              <div key={row.id} className="exp-ledger-row">
                <div className="exp-ledger-rule" aria-hidden="true" />
                <span className="exp-ledger-num exp-ledger-cell">{row.id}</span>
                <h3 className="exp-ledger-role exp-ledger-cell">{row.role}</h3>
                <p className="exp-ledger-scope exp-ledger-cell">{row.scope}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 05. Bottom Ocean Blue CTA Band */}
        <div className="exp-cta-band">
          <div>
            <p className="exp-cta-eyebrow">Direct Consultation</p>
            <h2 className="exp-cta-title">
              Speak directly with our <em>engineering team.</em>
            </h2>
          </div>

          <button
            type="button"
            className="exp-btn-lime"
            onClick={() => handoffTo(CONTACT_NAVIGATION_EVENT)}
          >
            <span className="exp-btn-lime-surface" aria-hidden="true" />
            <span className="exp-btn-lime-label">Let’s Connect</span>
            <ArrowUpRight className="exp-btn-lime-icon" />
          </button>
        </div>
      </section>

      {/* Minimal Ocean Blue Curtain Overlay */}
      <div
        ref={curtainRef}
        className="exp-transition"
        data-destination="experts"
        aria-hidden="true"
      >
        <div className="exp-transition-mask">
          <span className="exp-transition-word" data-experts-word="experts">
            OUR EXPERTS
          </span>
          <span className="exp-transition-word" data-experts-word="home">
            HOME
          </span>
        </div>
      </div>
    </>,
    document.body,
  );
}
