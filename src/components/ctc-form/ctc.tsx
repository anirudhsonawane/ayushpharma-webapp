import {
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";

import { createPortal, flushSync } from "react-dom";

import {
  playContactRouteTransition,
  resetContactRouteTransition,
  prefersRouteReducedMotion,
  type ContactDestination,
} from "./ctc-route-motion";

import "./ctcStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   SHARED CONTACT ROUTE CONTROLLER
========================================= */

const CONTACT_EMAIL = "info@ayushpharmaeng.com";

const HOME_ROUTE = "/";

const CONTACT_ROUTE = "/contact";

const HOME_TITLE = "Ayush Pharma & Engineering";

const CONTACT_TITLE = "Contact Us | Ayush Pharma & Engineering";

/* =========================================
   SHARED NAVIGATION EVENT
========================================= */

const CONTACT_NAVIGATION_EVENT = "ayush:open-contact";

type InputMode = "pointer" | "keyboard";

interface ContactNavigationDetail {
  trigger?: HTMLElement;
  inputMode?: InputMode;
}

/* =========================================
   HISTORY CONFIGURATION
========================================= */

const HISTORY_KEY = "__ayushContactSession";

const SESSION_ID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/* =========================================
   AVAILABLE SERVICES
========================================= */

const SERVICES = [
  "Airflow Visualisation / Smoke Study",
  "Aseptic Process Simulation",
  "Airflow Testing",
  "Cleanroom Validation",
  "Technical Consultancy",
  "Other Requirements",
];

/* =========================================
   ROUTE UTILITIES
========================================= */

function isContactRoute() {
  return window.location.pathname.replace(/\/+$/, "") === CONTACT_ROUTE;
}

function getHistoryState(): Record<string, unknown> {
  const state = window.history.state;

  if (state && typeof state === "object" && !Array.isArray(state)) {
    return { ...state };
  }

  return {};
}

/* =========================================
   SVG ICONS
========================================= */

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M5 19L19 5M5 5H19V19"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M5 5L19 19M19 5L5 19"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* =========================================
   KINETIC TRANSITION WORDMARK
========================================= */

function TransitionWord({
  destination,
  text,
}: {
  destination: ContactDestination;
  text: string;
}) {
  return (
    <div
      className="ctc-transition-word"
      data-ctc-word={destination}
      aria-hidden="true"
    >
      {Array.from(text).map((letter, index) => (
        <span className="ctc-transition-letter" key={`${letter}-${index}`}>
          {letter}
        </span>
      ))}
    </div>
  );
}

/* =========================================
   MASTER CONTACT COMPONENT
========================================= */

export default function ContactCTA() {
  const triggerRef = useRef<HTMLButtonElement>(null);

  const pageRef = useRef<HTMLElement>(null);

  const panelRef = useRef<HTMLDivElement>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);

  const curtainRef = useRef<HTMLDivElement>(null);

  /* Store the actual navigation origin.

     It can be the homepage CTA or
     a footer contact link. */

  const originRef = useRef<HTMLElement | null>(null);

  const timelineRef = useRef<ReturnType<
    typeof playContactRouteTransition
  > | null>(null);

  const visibleRouteRef = useRef(isContactRoute());

  const busyRef = useRef(false);

  const historyPendingRef = useRef(false);

  const inputModeRef = useRef<InputMode>("keyboard");

  const [isOpen, setIsOpen] = useState(isContactRoute);

  const [status, setStatus] = useState("");

  /* =======================================
     INPUT-AWARE FOCUS MANAGEMENT
  ======================================= */

  function setInputMode(mode: InputMode) {
    inputModeRef.current = mode;

    if (triggerRef.current) {
      triggerRef.current.dataset.ctcInput = mode;
    }

    if (pageRef.current) {
      pageRef.current.dataset.ctcInput = mode;
    }

    if (originRef.current) {
      originRef.current.dataset.ctcInput = mode;
    }
  }

  /* =======================================
     HOMEPAGE INTERACTION LOCK
  ======================================= */

  function lockHomepage(locked: boolean) {
    const root = document.getElementById("root");

    if (root) {
      root.inert = locked;
    }
  }

  function lockContactPage(locked: boolean) {
    if (pageRef.current) {
      pageRef.current.inert = locked;
    }
  }

  /* =======================================
     RESTORE THE CORRECT FOCUS TARGET

     Do not focus the hidden homepage
     CTA when the visitor originally
     opened Contact from the footer.
  ======================================= */

  function restoreRouteFocus(contact: boolean) {
    if (contact) {
      headingRef.current?.focus({
        preventScroll: true,
      });

      return;
    }

    const origin = originRef.current ?? triggerRef.current;

    if (
      origin?.isConnected &&
      origin.getClientRects().length > 0 &&
      !origin.closest("[inert]") &&
      window.getComputedStyle(origin).visibility !== "hidden"
    ) {
      origin.focus({
        preventScroll: true,
      });

      return;
    }

    const fallback = triggerRef.current;

    if (
      fallback?.isConnected &&
      fallback.getClientRects().length > 0 &&
      !fallback.closest("[inert]") &&
      window.getComputedStyle(fallback).visibility !== "hidden"
    ) {
      fallback.focus({
        preventScroll: true,
      });
    }
  }

  /* =======================================
     EXCHANGE ROUTE CONTENT

     The exchange occurs behind the
     existing GSAP transition curtain.
  ======================================= */

  function exchangePage(contact: boolean) {
    visibleRouteRef.current = contact;

    flushSync(() => {
      setIsOpen(contact);

      if (contact) {
        setStatus("");
      }
    });

    document.title = contact ? CONTACT_TITLE : HOME_TITLE;

    if (contact && panelRef.current) {
      panelRef.current.scrollTop = 0;
    }
  }

  /* =======================================
     TRANSITION COMPLETION
  ======================================= */

  function finishTransition() {
    timelineRef.current = null;

    busyRef.current = false;

    const contact = visibleRouteRef.current;

    /* Synchronize rapid browser
       Back and Forward navigation. */

    if (contact !== isContactRoute()) {
      syncRoute();

      return;
    }

    lockHomepage(contact);

    lockContactPage(!contact);

    restoreRouteFocus(contact);
  }

  /* =======================================
     EXISTING GSAP ROUTE TRANSITION
  ======================================= */

  function syncRoute() {
    if (busyRef.current) {
      return;
    }

    const contact = isContactRoute();

    if (contact === visibleRouteRef.current) {
      return;
    }

    const curtain = curtainRef.current;

    busyRef.current = true;

    lockHomepage(true);

    lockContactPage(true);

    /* Reduced-motion support. */

    if (!curtain || prefersRouteReducedMotion()) {
      exchangePage(contact);

      finishTransition();

      return;
    }

    const destination: ContactDestination = contact ? "contact" : "home";

    timelineRef.current = playContactRouteTransition(curtain, {
      destination,

      getOrigin: () => originRef.current ?? triggerRef.current,

      onExchange: () => {
        exchangePage(contact);
      },

      onComplete: finishTransition,
    });

    curtain.focus({
      preventScroll: true,
    });
  }

  /* =======================================
     SHARED CONTACT NAVIGATION

     Both homepage and footer use
     this exact same function.
  ======================================= */

  function navigateToContact(trigger: HTMLElement | null, mode: InputMode) {
    if (busyRef.current || historyPendingRef.current || isContactRoute()) {
      return;
    }

    originRef.current = trigger ?? triggerRef.current;

    setInputMode(mode);

    window.history.pushState(
      {
        ...getHistoryState(),

        [HISTORY_KEY]: SESSION_ID,
      },

      "",

      CONTACT_ROUTE,
    );

    syncRoute();
  }

  /* =======================================
     HOMEPAGE CTA CLICK
  ======================================= */

  function openContact(event: MouseEvent<HTMLButtonElement>) {
    navigateToContact(
      event.currentTarget,

      event.detail === 0 ? "keyboard" : "pointer",
    );
  }

  /* =======================================
     RETURN TO HOMEPAGE
  ======================================= */

  function closeContact() {
    if (busyRef.current || historyPendingRef.current) {
      return;
    }

    if (!isContactRoute()) {
      syncRoute();

      return;
    }

    const state = getHistoryState();

    /* Return to the original homepage
       history entry, preserving its
       existing scroll position. */

    if (state[HISTORY_KEY] === SESSION_ID) {
      historyPendingRef.current = true;

      window.history.back();

      return;
    }

    /* Direct visit or refreshed
       contact page. */

    delete state[HISTORY_KEY];

    window.history.replaceState(state, "", HOME_ROUTE);

    syncRoute();
  }

  /* =======================================
     EDITORIAL HOME NAVIGATION
  ======================================= */

  function handleHomeLink(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();

    closeContact();
  }

  /* =======================================
     INITIALIZATION & EVENT LISTENERS
  ======================================= */

  useLayoutEffect(() => {
    const root = document.getElementById("root");

    const originalInert = root?.inert ?? false;

    setInputMode("keyboard");

    /* =====================================
       FOOTER CONTACT REQUEST

       The footer dispatches a cancelable
       custom event instead of performing
       a normal browser reload.
    ===================================== */

    function handleExternalContact(event: Event) {
      const request = event as CustomEvent<ContactNavigationDetail>;

      /* Acknowledge the request so
         the footer cancels navigation. */

      request.preventDefault();

      const detail = request.detail;

      const trigger =
        detail?.trigger instanceof HTMLElement ? detail.trigger : null;

      navigateToContact(
        trigger,

        detail?.inputMode === "keyboard" ? "keyboard" : "pointer",
      );
    }

    function handlePointerDown() {
      setInputMode("pointer");
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (
        [
          "Tab",
          "Enter",
          " ",
          "Escape",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Home",
          "End",
        ].includes(event.key)
      ) {
        setInputMode("keyboard");
      }

      if (event.key === "Escape" && isContactRoute() && !busyRef.current) {
        event.preventDefault();

        closeContact();
      }
    }

    function handlePopState() {
      historyPendingRef.current = false;

      syncRoute();
    }

    /* SHARED CONTACT EVENT */

    window.addEventListener(CONTACT_NAVIGATION_EVENT, handleExternalContact);

    /* INPUT EVENTS */

    window.addEventListener("pointerdown", handlePointerDown, true);

    window.addEventListener("keydown", handleKeyDown, true);

    /* BROWSER HISTORY */

    window.addEventListener("popstate", handlePopState);

    /* DIRECT CONTACT PAGE ENTRY */

    const initialContact = isContactRoute();

    visibleRouteRef.current = initialContact;

    lockHomepage(initialContact);

    lockContactPage(!initialContact);

    document.title = initialContact ? CONTACT_TITLE : HOME_TITLE;

    if (initialContact) {
      restoreRouteFocus(true);
    }

    /* =====================================
       CLEANUP
    ===================================== */

    return () => {
      window.removeEventListener(
        CONTACT_NAVIGATION_EVENT,
        handleExternalContact,
      );

      window.removeEventListener("pointerdown", handlePointerDown, true);

      window.removeEventListener("keydown", handleKeyDown, true);

      window.removeEventListener("popstate", handlePopState);

      timelineRef.current?.kill();

      timelineRef.current = null;

      busyRef.current = false;

      historyPendingRef.current = false;

      if (curtainRef.current) {
        resetContactRouteTransition(curtainRef.current);
      }

      if (root) {
        root.inert = originalInert;
      }

      originRef.current = null;
    };
  }, []);

  /* =======================================
     CONTACT FORM SUBMISSION

     Existing mailto functionality
     remains unchanged.
  ======================================= */

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);

    const name = String(data.get("name") ?? "");

    const email = String(data.get("email") ?? "");

    const company = String(data.get("company") ?? "");

    const phone = String(data.get("phone") ?? "");

    const service = String(data.get("service") ?? "");

    const message = String(data.get("message") ?? "");

    const subject = `Project enquiry — ${service}`;

    const body = [
      "Dear Ayush Pharma & Engineering,",
      "",
      "I would like to enquire about your services.",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Company: ${company || "Not provided"}`,
      `Phone: ${phone || "Not provided"}`,
      `Required service: ${service}`,
      "",
      "Project requirements:",
      message,
      "",
      "Regards,",
      name,
    ].join("\n");

    const mailto =
      `mailto:${CONTACT_EMAIL}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    setStatus(
      "Your enquiry is ready. Review and send it using your email application.",
    );

    window.location.href = mailto;
  }

  return (
    <>
      {/* ===================================
          HOMEPAGE CTA
      =================================== */}

      <button
        ref={triggerRef}
        type="button"
        className="landing-editorial-cta ctc-aperture"
        aria-label="Let’s Connect"
        aria-controls="ayush-contact-page"
        aria-expanded={isOpen}
        onClick={openContact}
      >
        <span className="ctc-surface" aria-hidden="true" />

        <span className="ctc-label">Let’s Connect</span>

        <span className="ctc-icon" aria-hidden="true">
          <ArrowIcon />
        </span>
      </button>

      {createPortal(
        <>
          {/* ===============================
              INDEPENDENT CONTACT PAGE
          =============================== */}

          <section
            ref={pageRef}
            id="ayush-contact-page"
            className="ctc-page"
            aria-labelledby="ctc-page-heading"
            hidden={!isOpen}
          >
            <div ref={panelRef} className="ctc-page-panel" data-native-scroll>
              {/* ===========================
                  CONTACT NAVIGATION
              =========================== */}

              <header className="ctc-page-header">
                <button
                  type="button"
                  className="ctc-page-brand"
                  onClick={closeContact}
                  aria-label="Return to previous page"
                >
                  <img
                    src="/assets/brand/ap-white.png"
                    alt="Ayush Pharma & Engineering"
                  />
                </button>

                <span className="ctc-page-index">CONTACT / 01</span>

                <button
                  type="button"
                  className="ctc-page-close"
                  aria-label="Close contact page"
                  onClick={closeContact}
                >
                  <span>Close</span>

                  <span className="ctc-close-icon" aria-hidden="true">
                    <CloseIcon />
                  </span>
                </button>
              </header>

              {/* ===========================
                  CONTACT CONTENT
              =========================== */}

              <main className="ctc-page-main">
                <div className="ctc-page-editorial">
                  <p className="ctc-page-eyebrow">THE NEXT STEP IS YOURS.</p>

                  <h2
                    ref={headingRef}
                    tabIndex={-1}
                    id="ctc-page-heading"
                    className="ctc-page-heading"
                  >
                    Let’s start a
                    <span>
                      conversation
                      <i>.</i>
                    </span>
                  </h2>

                  <p className="ctc-page-description">
                    Built on experience. Driven by excellence. Let’s discuss
                    your pharmaceutical engineering and validation requirements.
                  </p>

                  <div className="ctc-page-email">
                    <span>DIRECT ENQUIRIES</span>

                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>

                    <p>Maharashtra, India</p>
                  </div>
                </div>

                {/* =========================
                    PROJECT ENQUIRY FORM
                ========================= */}

                <form className="ctc-page-form" onSubmit={handleSubmit}>
                  <div className="ctc-form-heading">
                    <span>01 / PROJECT ENQUIRY</span>

                    <h3>Tell us about your project.</h3>
                  </div>

                  {/* NAME AND EMAIL */}

                  <div className="ctc-form-row">
                    <label className="ctc-field">
                      <span>Full name *</span>

                      <input
                        type="text"
                        name="name"
                        placeholder="Your name"
                        autoComplete="name"
                        required
                      />
                    </label>

                    <label className="ctc-field">
                      <span>Email address *</span>

                      <input
                        type="email"
                        name="email"
                        placeholder="Your email"
                        autoComplete="email"
                        required
                      />
                    </label>
                  </div>

                  {/* COMPANY AND PHONE */}

                  <div className="ctc-form-row">
                    <label className="ctc-field">
                      <span>Company</span>

                      <input
                        type="text"
                        name="company"
                        placeholder="Company name"
                        autoComplete="organization"
                      />
                    </label>

                    <label className="ctc-field">
                      <span>Phone number</span>

                      <input
                        type="tel"
                        name="phone"
                        placeholder="Your phone number"
                        autoComplete="tel"
                      />
                    </label>
                  </div>

                  {/* SERVICE SELECTION */}

                  <label className="ctc-field">
                    <span>Required service *</span>

                    <select name="service" defaultValue="" required>
                      <option value="" disabled>
                        Select a service
                      </option>

                      {SERVICES.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* PROJECT REQUIREMENTS */}

                  <label className="ctc-field">
                    <span>Project requirements *</span>

                    <textarea
                      name="message"
                      placeholder="Tell us about your requirements..."
                      rows={3}
                      required
                    />
                  </label>

                  {/* SEND ENQUIRY */}

                  <div className="ctc-form-actions">
                    <button type="submit" className="ctc-submit">
                      <span>Send enquiry</span>

                      <ArrowIcon />
                    </button>

                    <p>
                      Opens your email application with the enquiry details.
                    </p>

                    <p
                      className="ctc-form-status"
                      role="status"
                      aria-live="polite"
                    >
                      {status}
                    </p>
                  </div>
                </form>
              </main>

              {/* ===========================
                  COMPANY SIGNATURE
              =========================== */}

              <div className="ctc-page-signature">
                <span>AYUSH PHARMA &amp; ENGINEERING</span>

                <span>PRECISION. QUALITY. DEDICATION.</span>
              </div>

              {/* ===========================
                  EDITORIAL HOME NAVIGATION
              =========================== */}

              <nav
                className="ctc-home-navigation"
                aria-label="Return navigation"
              >
                <a href="/" className="ctc-home-link" onClick={handleHomeLink}>
                  <div className="ctc-home-meta">
                    <span>(RETURN)</span>

                    <span>BACK TO LANDING</span>
                  </div>

                  <div className="ctc-home-word-row">
                    <span className="ctc-home-word">HOME</span>

                    <span className="ctc-home-arrow">
                      <ArrowIcon />
                    </span>
                  </div>

                  <div className="ctc-home-rule" aria-hidden="true" />
                </a>
              </nav>
            </div>
          </section>

          {/* ===============================
              GLOBAL GSAP TRANSITION SURFACE

              Shared by:
              - Homepage CTA
              - Footer Let's Connect
              - Footer Contact navigation
          =============================== */}

          <div
            ref={curtainRef}
            className="ctc-transition"
            data-destination="contact"
            data-native-scroll
            tabIndex={-1}
            aria-label="Page transition"
          >
            <div className="ctc-transition-content">
              <div className="ctc-transition-meta">
                <span className="ctc-transition-next">(NEXT)</span>

                <span className="ctc-transition-return">(RETURN)</span>

                <span>AYUSH PHARMA &amp; ENGINEERING</span>
              </div>

              <div className="ctc-transition-mask">
                <TransitionWord destination="contact" text="CONTACT" />

                <TransitionWord destination="home" text="HOME" />
              </div>

              <div className="ctc-transition-rule" />
            </div>
          </div>
        </>,

        document.body,
      )}
    </>
  );
}
