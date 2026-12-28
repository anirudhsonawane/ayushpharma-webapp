import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  playServicesRouteTransition,
  resetServicesRouteTransition,
  prefersServicesReducedMotion,
  type ServicesDestination,
} from "./services-route-motion";
import { useServicesPageMotion } from "./services-page-motion";

import "./services-page.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   SERVICES — FULL PAGE (/services)
   Awwwards Editorial Rows + Minimal Curtain
   Event: window "ayush:open-services"
========================================= */

const HOME_ROUTE = "/";
const SERVICES_ROUTE = "/services";

const HOME_TITLE = "Ayush Pharma & Engineering";
const SERVICES_TITLE = "Services | Ayush Pharma & Engineering";

export const SERVICES_NAVIGATION_EVENT = "ayush:open-services";
const EXPERTS_NAVIGATION_EVENT = "ayush:open-experts";
const CONTACT_NAVIGATION_EVENT = "ayush:open-contact";

const SERVICE_ITEMS = [
  {
    id: "01",
    title: "Airflow Visualisation",
    image: "/assets/images/services/airflow-visualisation.webp",
    alt: "Airflow visualisation smoke study in a pharmaceutical cleanroom",
    deliverables: [
      "Multi-angle videography",
      "Dynamic & static smoke studies",
      "Airflow pattern assessment",
      "Critical zone visualisation",
    ],
    copy: "Air Flow Visualization Studies (Smoke Study) with professional multi-angle videography capturing complete, defensible visual evidence for regulatory compliance.",
    tags: ["EU GMP Annex 1", "ISO 14644-3, -4", "Multi-Angle Video"],
  },
  {
    id: "02",
    title: "Aseptic Process Simulation",
    image: "/assets/images/services/aseptic-process.webp",
    alt: "Pharmaceutical aseptic manufacturing line simulation",
    deliverables: [
      "Media fill support",
      "Multi-angle videography",
      "On-site intervention review",
      "Traceable documentation",
    ],
    copy: "Aseptic Process Simulation (Media Fill) with multi-angle videography and on-site review evaluating operator interventions and sterile line controls end to end.",
    tags: ["EU GMP Annex 1", "FDA Guidance", "On-Site Review"],
  },
  {
    id: "03",
    title: "Pure Steam Quality Testing",
    image: "/assets/images/services/airflow-testing.webp",
    alt: "Pure steam quality testing instrumentation",
    deliverables: [
      "Dryness value testing",
      "Superheat value assessment",
      "Non-condensable gas testing",
      "Audit-ready test reports",
    ],
    copy: "Comprehensive pure steam quality testing confirming compliant sterilization utility performance with raw data and QMS-reviewed final documentation.",
    tags: ["EN 285", "HTM 2010", "ISPE Baseline Guide"],
  },
  {
    id: "04",
    title: "CSV & PLC Validation",
    image: "/assets/images/services/technical-consultancy.webp",
    alt: "Technical specialists reviewing pharmaceutical CSV and PLC validation documentation",
    deliverables: [
      "Computer System Validation (CSV)",
      "PLC validation support",
      "Data integrity documentation",
      "Audit readiness & training",
    ],
    copy: "Structured Computer System Validation (CSV) and PLC validation supporting automated pharmaceutical equipment, electronic records, and GxP compliance.",
    tags: ["21 CFR Part 11", "EU GMP Annex 11", "Data Integrity"],
  },
  {
    id: "05",
    title: "Thermal Validation & Mapping",
    image: "/assets/images/services/cleanroom-validation.webp",
    alt: "Thermal validation and temperature mapping in pharmaceutical systems",
    deliverables: [
      "Autoclave & DHS validation",
      "Tunnel & lyophilizer studies",
      "Thermal mapping reports",
      "IQ / OQ / PQ documentation",
    ],
    copy: "End-to-end thermal validation and mapping covering Autoclave, DHS, Tunnel, and Lyophilizer systems with traceable calibration and audit-ready dossiers.",
    tags: ["EN 285", "HTM 2010", "ISPE Baseline Guide"],
  },
  {
    id: "06",
    title: "HVAC Validations",
    image: "/assets/images/services/cleanroom-validation.webp",
    alt: "Pharmaceutical cleanroom HVAC validation environment",
    deliverables: [
      "HEPA filter integrity testing",
      "Air velocity & uniformity",
      "Differential pressure cascades",
      "Particle count assessment",
    ],
    copy: "Full HVAC and cleanroom performance validation verifying HEPA integrity, air change rates, pressure differentials, and controlled environment classifications.",
    tags: ["EN 285", "ASHRAE Standards", "Grades A–D"],
  },
  {
    id: "07",
    title: "Compressed Air & N2 Sampling",
    image: "/assets/images/services/airflow-testing.webp",
    alt: "Compressed air and nitrogen gas sampling equipment",
    deliverables: [
      "Compressed air sampling",
      "Nitrogen gas sampling",
      "Purity & quality assessment",
      "Regulatory compliance reports",
    ],
    copy: "Precision compressed air and nitrogen gas sampling verifying critical utility purity across pharmaceutical production lines with complete documentation.",
    tags: ["ISO 8573", "EU GMP Annex 1", "Critical Utilities"],
  },
] as const;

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

function isServicesRoute() {
  return window.location.pathname.replace(/\/+$/, "") === SERVICES_ROUTE;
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

export default function ServicesPage() {
  const pageRef = useRef<HTMLElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<ReturnType<typeof playServicesRouteTransition> | null>(
    null,
  );

  const visibleRef = useRef(isServicesRoute());
  const busyRef = useRef(false);

  const [isOpen, setIsOpen] = useState(isServicesRoute);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useServicesPageMotion(pageRef, isOpen);

  function transitionTo(destination: ServicesDestination, pushHistory = true) {
    if (busyRef.current) return;

    const wantOpen = destination === "services";
    if (visibleRef.current === wantOpen) return;

    const targetUrl = wantOpen ? SERVICES_ROUTE : HOME_ROUTE;
    const targetTitle = wantOpen ? SERVICES_TITLE : HOME_TITLE;

    const applyState = () => {
      visibleRef.current = wantOpen;
      setIsOpen(wantOpen);
      setWebsiteInert(wantOpen);
      document.title = targetTitle;

      if (wantOpen) {
        window.dispatchEvent(
          new CustomEvent("ayush:route-exchange", {
            detail: { active: "services" },
          }),
        );
      }

      if (pushHistory) {
        window.history.pushState(
          { ...(window.history.state ?? {}), __ayushServices: wantOpen },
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

    if (!curtain || prefersServicesReducedMotion()) {
      applyState();
      finishFocus();
      return;
    }

    busyRef.current = true;

    timelineRef.current?.kill();
    timelineRef.current = playServicesRouteTransition(curtain, {
      destination,
      onExchange: applyState,
      onComplete: () => {
        busyRef.current = false;
        timelineRef.current = null;
        finishFocus();
      },
    });
  }

  function openExpertsFromServices() {
    handoffTo(EXPERTS_NAVIGATION_EVENT);
  }

  function handoffTo(eventName: string) {
    if (busyRef.current) return;

    // Keep /services mounted behind the incoming curtain
    // so the Home screen never flashes during the wipe.
    window.dispatchEvent(
      new CustomEvent(eventName, {
        cancelable: true,
        detail: { inputMode: "pointer" },
      }),
    );
  }

  useEffect(() => {
    if (isServicesRoute()) {
      setWebsiteInert(true);
      document.title = SERVICES_TITLE;
    }

    const handleOpenEvent = (event: Event) => {
      const custom = event as CustomEvent<{ trigger?: HTMLElement }>;
      if (custom.detail?.trigger) {
        triggerRef.current = custom.detail.trigger;
      }
      event.preventDefault();
      transitionTo("services", true);
    };

    const handlePopState = () => {
      const onServices = isServicesRoute();
      if (onServices !== visibleRef.current) {
        transitionTo(onServices ? "services" : "home", false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && visibleRef.current && !busyRef.current) {
        transitionTo("home", true);
      }
    };

    const handleRouteExchange = (event: Event) => {
      const custom = event as CustomEvent<{ active?: string }>;
      if (custom.detail?.active !== "services" && visibleRef.current) {
        visibleRef.current = false;
        setIsOpen(false);
      }
    };

    window.addEventListener(SERVICES_NAVIGATION_EVENT, handleOpenEvent);
    window.addEventListener("ayush:route-exchange", handleRouteExchange);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(SERVICES_NAVIGATION_EVENT, handleOpenEvent);
      window.removeEventListener("ayush:route-exchange", handleRouteExchange);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("keydown", handleKeyDown);
      timelineRef.current?.kill();
      if (curtainRef.current) {
        resetServicesRouteTransition(curtainRef.current);
      }
      setWebsiteInert(false);
    };
  }, []);

  return createPortal(
    <>
      <section
        ref={pageRef}
        id="ayush-services-page"
        className="svp-page"
        aria-label="Services at Ayush Pharma and Engineering"
        hidden={!isOpen}
      >
        {/* Minimal Header (matches Contact Us page) */}
        <header className="svp-nav">
          <button
            type="button"
            className="svp-nav-home"
            onClick={() => transitionTo("home", true)}
          >
            HOME
          </button>

          <span className="svp-nav-brand">AYUSH PHARMA &amp; ENGINEERING</span>

          <div className="svp-nav-end">
            <button
              type="button"
              className="svp-kinetic-switch"
              onClick={openExpertsFromServices}
              aria-label="Go to Our Experts"
            >
              <span className="svp-kinetic-symbol" aria-hidden="true">
                <span className="svp-kinetic-dot" />
                <span className="svp-kinetic-cross">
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

              <span className="svp-kinetic-mask" aria-hidden="true">
                <span className="svp-kinetic-primary">SERVICES</span>
                <span className="svp-kinetic-secondary">OUR EXPERTS</span>
              </span>
            </button>
          </div>
        </header>

        {/* Monumental SERVICES Header */}
        <div className="svp-hero">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="svp-wordmark"
            aria-label="Services at Ayush Pharma and Engineering"
          >
            SERVICES
          </h1>
        </div>

        {/* Stacked Awwwards Editorial Service Rows */}
        <section className="svp-rows" aria-label="Core validation services">
          {SERVICE_ITEMS.map((service) => {
            const rowExpanded = expandedId === service.id;

            return (
              <article
                key={service.id}
                className={`svp-row${rowExpanded ? " is-open" : ""}`}
              >
                <div className="svp-row-rule" aria-hidden="true" />

                <button
                  type="button"
                  className="svp-row-main"
                  aria-expanded={rowExpanded}
                  onClick={() =>
                    setExpandedId((prev) =>
                      prev === service.id ? null : service.id,
                    )
                  }
                >
                  <span className="svp-idx">{service.id}</span>

                  <div className="svp-title-mask">
                    <h2 className="svp-title">{service.title}</h2>
                  </div>

                  <ul className="svp-micro-list">
                    {service.deliverables.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <p className="svp-copy">{service.copy}</p>

                  <div className="svp-media">
                    <img
                      className="svp-media-img"
                      src={service.image}
                      alt={service.alt}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                    />
                  </div>
                </button>

                <div className="svp-expand">
                  <div className="svp-expand-inner">
                    <div className="svp-expand-bar">
                      <div className="svp-tags">
                        {service.tags.map((tag) => (
                          <span key={tag} className="svp-tag">
                            {tag}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="svp-enquire"
                        onClick={() => handoffTo(CONTACT_NAVIGATION_EVENT)}
                      >
                        <span>Discuss {service.title}</span>
                        <ArrowUpRight className="svp-enquire-arrow" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Ocean Blue Bottom CTA Band */}
        <div className="svp-cta-band">
          <div>
            <p className="svp-cta-eyebrow">Next Step</p>
            <h2 className="svp-cta-title">
              Ready for your next <em>inspection-ready</em> study?
            </h2>
          </div>

          <button
            type="button"
            className="svp-btn-lime"
            onClick={() => handoffTo(CONTACT_NAVIGATION_EVENT)}
          >
            <span className="svp-btn-lime-surface" aria-hidden="true" />
            <span className="svp-btn-lime-label">Let’s Connect</span>
            <ArrowUpRight className="svp-btn-lime-icon" />
          </button>
        </div>
      </section>

      {/* Minimal Ocean Blue Curtain Overlay */}
      <div
        ref={curtainRef}
        className="svp-transition"
        data-destination="services"
        aria-hidden="true"
      >
        <div className="svp-transition-mask">
          <span
            className="svp-transition-word"
            data-services-word="services"
          >
            SERVICES
          </span>
          <span className="svp-transition-word" data-services-word="home">
            HOME
          </span>
        </div>
      </div>
    </>,
    document.body,
  );
}
