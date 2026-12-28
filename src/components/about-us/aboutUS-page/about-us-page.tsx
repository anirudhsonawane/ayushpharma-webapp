import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent as ReactTouchEvent,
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
const SERVICES_NAVIGATION_EVENT = "ayush:open-services";
const CONTACT_NAVIGATION_EVENT = "ayush:open-contact";

const MILESTONES = [
  {
    year: "ORIGIN",
    title: "Started as Anirudh Digital Studio",
    body: "Our journey began delivering dedicated technical, documentation, and videography services under the name Anirudh Digital Studio — building the precision and trust that still guide us today.",
  },
  {
    year: "2012",
    title: "Launched Ayush Pharma & Engineering",
    body: "Launched a focused pharmaceutical validation and engineering organization specializing in airflow visualisation, aseptic process simulation, CQV, and GxP compliance.",
  },
  {
    year: "TODAY",
    title: "ISO 9001:2015 Certified Partner",
    body: "With over 18 years of combined team experience, we serve leading pharmaceutical organizations across Maharashtra, Telangana, Madhya Pradesh, and Gujarat.",
  },
  {
    year: "FORWARD",
    title: "Still Moving Forward",
    body: "Continuing to grow our multi-angle videography, CSV & PLC validation, thermal mapping, pure steam testing, and dedicated audit support for the future of pharma.",
  },
];

const WORK_CARDS = [
  {
    id: "01",
    variant: "clarity",
    graphicLabel: "Requirement\nUnderstanding",
    body: "We engage closely with your QA and engineering teams to define scope, critical zones, and applicable regulatory guidelines from day one.",
    detail: "EU GMP Annex 1, WHO GMP, PIC/S, FDA & ISO 14644-3 / -4 alignment.",
    detailLabel: "Standards",
    tag: "Step 01",
    icon: "shield",
  },
  {
    id: "02",
    variant: "precision",
    graphicLabel: "Multi-Angle\nVideography",
    body: "High-clarity multi-angle camera capture documents airflow patterns and aseptic interventions as complete, defensible visual evidence.",
    detail: "Smoke studies & media fill reviews captured from critical angles.",
    detailLabel: "Visual Proof",
    tag: "Step 02",
    icon: "wind",
  },
  {
    id: "03",
    variant: "audit",
    graphicLabel: "QMS Review\n& Handover",
    body: "Internal quality checks review every observation, raw dataset, and final report to ensure full QMS accuracy before handover.",
    detail: "Complete raw data, final reports, video logs & sign-off dossiers.",
    detailLabel: "Dossier Pack",
    tag: "Step 03",
    icon: "doc",
  },
  {
    id: "04",
    variant: "execution",
    graphicLabel: "Timely\nExecution",
    body: "Structured project planning and experienced site engineers deliver on-time execution without compromising quality or plant schedules.",
    detail: "Maharashtra, Telangana, Madhya Pradesh, Gujarat & pan-India sites.",
    detailLabel: "Coverage",
    tag: "Step 04",
    icon: "clock",
  },
  {
    id: "05",
    variant: "integrity",
    graphicLabel: "Audit Support\n& Beyond",
    body: "Dedicated regulatory audit and inspection support continues even after project completion, backed by founder-led review.",
    detail: "On-site & remote inspection assistance with Anand Sonawane’s oversight.",
    detailLabel: "Oversight",
    tag: "Step 05",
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
  "An ISO 9001:2015 certified partner since 2012, delivering Commissioning, Qualification, Validation (CQV), and audit-ready GxP compliance for regulated pharmaceutical facilities.".split(
    " ",
  );

function isAboutRoute() {
  return window.location.pathname.replace(/\/+$/, "") === ABOUT_ROUTE;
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

export default function AboutUsPage() {
  const pageRef = useRef<HTMLElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const workViewportRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const wheelLockRef = useRef(0);
  const lastWheelEventRef = useRef(0);
  const timelineRef = useRef<ReturnType<typeof playAboutRouteTransition> | null>(
    null,
  );

  const visibleRef = useRef(isAboutRoute());
  const busyRef = useRef(false);

  const [isOpen, setIsOpen] = useState(isAboutRoute);
  const [visibleCount, setVisibleCount] = useState<2 | 3>(() =>
    typeof window !== "undefined" && window.innerWidth <= 1060 ? 2 : 3,
  );
  const [slidePage, setSlidePage] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>("01");

  // Exact grid stops:
  // Desktop (3 visible): [0] -> cards 0,1,2 | [2] -> cards 2,3,4 (2 stops)
  // Tablet  (2 visible): [0] -> cards 0,1   | [2] -> cards 2,3 | [3] -> cards 3,4
  const slideStops = visibleCount === 3 ? [0, 2] : [0, 2, 3];
  const lastPage = slideStops.length - 1;
  const safeSlidePage = Math.min(slidePage, lastPage);
  const startIndex = slideStops[safeSlidePage] ?? 0;

  const slideStateRef = useRef({ page: safeSlidePage, lastPage });
  slideStateRef.current = { page: safeSlidePage, lastPage };

  useAboutUsPageMotion(pageRef, isOpen);

  // Sync grid column count cleanly across desktop & tablet
  useEffect(() => {
    const updateCols = () => {
      const next: 2 | 3 = window.innerWidth <= 1060 ? 2 : 3;
      setVisibleCount((prev) => {
        if (prev === next) return prev;
        setSlidePage(0);
        return next;
      });
      if (workViewportRef.current && workViewportRef.current.scrollLeft !== 0) {
        workViewportRef.current.scrollLeft = 0;
      }
    };

    updateCols();
    window.addEventListener("resize", updateCols);
    return () => window.removeEventListener("resize", updateCols);
  }, []);

  // Native non-passive wheel listener blocks Safari Back/Forward history swipe & momentum bounce
  useEffect(() => {
    if (!isOpen) return;
    const viewport = workViewportRef.current;
    if (!viewport) return;

    const onWheel = (event: WheelEvent) => {
      if (window.innerWidth <= 680) return;

      const absX = Math.abs(event.deltaX);
      const absY = Math.abs(event.deltaY);

      if (absX <= absY || absX < 4) return;

      event.preventDefault();

      const now = Date.now();
      const gapSinceLast = now - lastWheelEventRef.current;
      lastWheelEventRef.current = now;

      if (now < wheelLockRef.current && gapSinceLast < 140) return;
      if (absX < 18) return;

      const { page, lastPage: maxPage } = slideStateRef.current;
      if (event.deltaX > 0 && page < maxPage) {
        wheelLockRef.current = now + 700;
        setSlidePage(page + 1);
      } else if (event.deltaX < 0 && page > 0) {
        wheelLockRef.current = now + 700;
        setSlidePage(page - 1);
      }
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [isOpen]);

  function goToSlidePage(page: number) {
    if (workViewportRef.current && workViewportRef.current.scrollLeft !== 0) {
      workViewportRef.current.scrollLeft = 0;
    }
    setSlidePage(Math.max(0, Math.min(page, lastPage)));
  }

  function handleToggleCard(id: string) {
    if (workViewportRef.current && workViewportRef.current.scrollLeft !== 0) {
      workViewportRef.current.scrollLeft = 0;
    }
    setExpandedId((prev) => (prev === id ? null : id));
  }

  function handleWorkTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    if (window.innerWidth <= 680) return;
    const touch = event.touches[0];
    if (!touch) return;
    swipeStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleWorkTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    if (window.innerWidth <= 680) return;
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.2) return;

    if (dx < 0) {
      goToSlidePage(safeSlidePage + 1);
    } else {
      goToSlidePage(safeSlidePage - 1);
    }
  }

  function handleWorkKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goToSlidePage(safeSlidePage + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToSlidePage(safeSlidePage - 1);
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

      if (wantOpen) {
        window.dispatchEvent(
          new CustomEvent("ayush:route-exchange", {
            detail: { active: "about" },
          }),
        );
      }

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

  function openServicesFromAbout() {
    if (busyRef.current) return;

    // Keep /about mounted behind the incoming /services curtain
    // so the Home screen never flashes during the wipe.
    window.dispatchEvent(
      new CustomEvent(SERVICES_NAVIGATION_EVENT, {
        cancelable: true,
        detail: { inputMode: "pointer" },
      }),
    );
  }

  function openContactFromAbout() {
    if (busyRef.current) return;

    // Keep /about mounted behind the incoming /contact curtain
    // so the Home screen never flashes during the wipe.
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

    const handleRouteExchange = (event: Event) => {
      const custom = event as CustomEvent<{ active?: string }>;
      if (custom.detail?.active !== "about" && visibleRef.current) {
        visibleRef.current = false;
        setIsOpen(false);
      }
    };

    window.addEventListener(ABOUT_NAVIGATION_EVENT, handleOpenEvent);
    window.addEventListener("ayush:route-exchange", handleRouteExchange);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(ABOUT_NAVIGATION_EVENT, handleOpenEvent);
      window.removeEventListener("ayush:route-exchange", handleRouteExchange);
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
        {/* Minimal Header (matches Contact Us page) */}
        <header className="aup-nav">
          <button
            type="button"
            className="aup-nav-home"
            onClick={() => transitionTo("home", true)}
          >
            HOME
          </button>

          <span className="aup-nav-brand">AYUSH PHARMA &amp; ENGINEERING</span>

          <div className="aup-nav-end">
            <button
              type="button"
              className="aup-kinetic-switch"
              onClick={openServicesFromAbout}
              aria-label="Go to Services page"
            >
              <span className="aup-kinetic-symbol" aria-hidden="true">
                <span className="aup-kinetic-dot" />
                <span className="aup-kinetic-cross">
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

              <span className="aup-kinetic-mask" aria-hidden="true">
                <span className="aup-kinetic-primary">ABOUT</span>
                <span className="aup-kinetic-secondary">SERVICES</span>
              </span>
            </button>
          </div>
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
              What happens when experience meets{" "}
              <em>engineering precision</em> and an uncompromising commitment to
              quality<span className="aup-headline-dot">?</span>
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
              Ayush Pharma &amp; Engineering is an ISO 9001:2015 certified
              organization specializing in Commissioning, Qualification &amp;
              Validation (CQV) and GxP compliance services.
            </p>

            <p>
              Following EU GMP Annex 1, WHO GMP, PIC/S, FDA, ISO 14644, EN 285,
              HTM 2010, and 21 CFR Part 11 guidelines, we deliver airflow
              visualisation with multi-angle videography, aseptic process
              simulation, pure steam quality testing, CSV &amp; PLC validation,
              thermal mapping, HVAC validation, and compressed gas sampling.
            </p>

            <p>
              Led by Founder Mr. Anand Sonawane alongside our qualified team
              with over 18 years of combined experience, we serve facilities
              across Maharashtra, Telangana, Madhya Pradesh, Gujarat, and
              partner sites nationwide — with dedicated support during audits.
            </p>

            <div className="aup-stats" aria-label="Company highlights">
              <div className="aup-stat-card">
                <span className="aup-stat-value">18+</span>
                <span className="aup-stat-label">Years combined experience</span>
              </div>
              <div className="aup-stat-card">
                <span className="aup-stat-value">07</span>
                <span className="aup-stat-label">Validation services</span>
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
                <p className="aup-polaroid-caption">
                  Anand Sonawane · Founder
                </p>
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
        <section className="aup-section aup-section--alt" aria-labelledby="aup-journey-title">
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
                <svg
                  className="aup-hww-pill-arrow"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2.5 9.5 9.5 2.5M4.5 2.5h5v5"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>

              <div className="aup-hww-rail-bottom">
                <p className="aup-hww-caption">
                  Validation, testing, and documentation built for inspection
                  readiness.
                </p>

                <div
                  className="aup-hww-arrows"
                  role="group"
                  aria-label="Slide How We Work cards"
                >
                  <button
                    type="button"
                    className="aup-hww-arrow"
                    onClick={() => goToSlidePage(safeSlidePage - 1)}
                    disabled={safeSlidePage === 0}
                    aria-label="Show previous cards"
                  >
                    <span aria-hidden="true">←</span>
                  </button>
                  <button
                    type="button"
                    className="aup-hww-arrow"
                    onClick={() => goToSlidePage(safeSlidePage + 1)}
                    disabled={safeSlidePage === lastPage}
                    aria-label="Show remaining cards"
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </aside>

            {/* Right Exact Grid Slide Track */}
            <div className="aup-hww-track-wrap">
              <div
                ref={workViewportRef}
                className="aup-hww-viewport"
                onTouchStart={handleWorkTouchStart}
                onTouchEnd={handleWorkTouchEnd}
                onKeyDown={handleWorkKeyDown}
                role="region"
                aria-label="How we work principles"
                tabIndex={0}
              >
                <div
                  className="aup-hww-track"
                  style={{
                    transform: `translate3d(calc(-${startIndex} * ((100% + var(--hww-gap)) / var(--hww-cols))), 0, 0)`,
                  }}
                >
                  {WORK_CARDS.map((card) => {
                    const isExpanded = expandedId === card.id;
                    const cleanTitle = card.graphicLabel.replace(/\n/g, " ");

                    return (
                      <article
                        key={card.id}
                        className={`aup-hww-card aup-hww-card--${card.variant}${
                          isExpanded ? " is-expanded" : ""
                        }`}
                        onClick={() => handleToggleCard(card.id)}
                        onMouseDown={(event) => {
                          // Prevent browser from shifting focus-scroll horizontally on mouse click
                          event.preventDefault();
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            handleToggleCard(card.id);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        aria-expanded={isExpanded}
                        aria-label={`${cleanTitle}${
                          isExpanded ? " (expanded)" : " — click to expand"
                        }`}
                      >
                        <span
                          className="aup-hww-notch-badge"
                          aria-hidden="true"
                        >
                          <WorkCardIcon name={card.icon} />
                        </span>

                        <div className="aup-hww-visual">
                          <div
                            className="aup-hww-visual-grid"
                            aria-hidden="true"
                          />
                          <span
                            className="aup-hww-sweep"
                            aria-hidden="true"
                          />
                          <span
                            className="aup-hww-cube aup-hww-cube--1"
                            aria-hidden="true"
                          />
                          <span
                            className="aup-hww-cube aup-hww-cube--2"
                            aria-hidden="true"
                          />
                          <span
                            className="aup-hww-cube aup-hww-cube--3"
                            aria-hidden="true"
                          />
                          <h3 className="aup-hww-visual-text">
                            {card.graphicLabel}
                          </h3>
                        </div>

                        <div className="aup-hww-card-body">
                          <span className="aup-hww-dash" aria-hidden="true" />
                          <p className="aup-hww-card-copy">{card.body}</p>

                          <div className="aup-hww-expand-panel">
                            <div className="aup-hww-expand-inner">
                              <div className="aup-hww-detail">
                                <span className="aup-hww-detail-label">
                                  {card.detailLabel}
                                </span>
                                <p className="aup-hww-detail-text">
                                  {card.detail}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="aup-hww-card-foot">
                            <span className="aup-hww-card-tag">
                              [{card.id}] · {card.tag}
                            </span>
                            <span
                              className="aup-hww-toggle"
                              aria-hidden="true"
                            >
                              {isExpanded ? "−" : "+"}
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              <div
                className="aup-hww-progress"
                aria-label="Slide position"
              >
                {slideStops.map((stop, idx) => (
                  <button
                    key={stop}
                    type="button"
                    className={`aup-hww-segment${
                      safeSlidePage === idx ? " is-active" : ""
                    }`}
                    onClick={() => goToSlidePage(idx)}
                    aria-label={
                      idx === 0
                        ? "Show starting cards"
                        : `Show cards ${stop + 1} to ${stop + visibleCount}`
                    }
                    aria-current={safeSlidePage === idx ? "true" : undefined}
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
              className="aup-btn-lime"
              onClick={openContactFromAbout}
            >
              <span className="aup-btn-lime-surface" aria-hidden="true" />
              <span className="aup-btn-lime-label">Let’s Connect</span>
              <span className="aup-btn-lime-icon" aria-hidden="true">↗</span>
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
