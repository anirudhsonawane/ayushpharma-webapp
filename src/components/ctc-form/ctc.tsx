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

   CONTACT ROUTE CONTROLLER
========================================= */

const CONTACT_EMAIL = "info@ayushpharmaeng.com";

const HOME_ROUTE = "/";
const CONTACT_ROUTE = "/contact";

const HOME_TITLE = "Ayush Pharma & Engineering";
const CONTACT_TITLE = "Contact Us | Ayush Pharma & Engineering";

const CONTACT_NAVIGATION_EVENT = "ayush:open-contact";

const HISTORY_KEY = "__ayushContactSession";

const SESSION_ID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

type InputMode = "pointer" | "keyboard";

interface ContactNavigationDetail {
  trigger?: HTMLElement;
  inputMode?: InputMode;
}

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
   ICONS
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
   TRANSITION TYPOGRAPHY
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
   CONTACT COMPONENT
========================================= */

export default function ContactCTA() {
  const triggerRef = useRef<HTMLButtonElement>(null);

  const pageRef = useRef<HTMLElement>(null);

  const panelRef = useRef<HTMLDivElement>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);

  const curtainRef = useRef<HTMLDivElement>(null);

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
     INPUT MODE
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
     INTERACTION LOCK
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
     FOCUS RESTORATION
  ======================================= */

  function restoreRouteFocus(contact: boolean) {
    if (contact) {
      headingRef.current?.focus({
        preventScroll: true,
      });

      return;
    }

    const candidates = [originRef.current, triggerRef.current];

    for (const element of candidates) {
      if (
        element?.isConnected &&
        element.getClientRects().length > 0 &&
        !element.closest("[inert]") &&
        getComputedStyle(element).visibility !== "hidden"
      ) {
        element.focus({
          preventScroll: true,
        });

        return;
      }
    }
  }

  /* =======================================
     ROUTE EXCHANGE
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

    if (contact !== isContactRoute()) {
      syncRoute();

      return;
    }

    lockHomepage(contact);
    lockContactPage(!contact);

    restoreRouteFocus(contact);
  }

  /* =======================================
     SYNCHRONIZE ROUTE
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
     OPEN CONTACT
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

  function openContact(event: MouseEvent<HTMLButtonElement>) {
    navigateToContact(
      event.currentTarget,

      event.detail === 0 ? "keyboard" : "pointer",
    );
  }

  /* =======================================
     CLOSE CONTACT

     Independent reverse animation.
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

    if (state[HISTORY_KEY] === SESSION_ID) {
      historyPendingRef.current = true;

      window.history.back();

      return;
    }

    delete state[HISTORY_KEY];

    window.history.replaceState(state, "", HOME_ROUTE);

    syncRoute();
  }

  /* =======================================
     INITIALIZATION
  ======================================= */

  useLayoutEffect(() => {
    const root = document.getElementById("root");

    const originalInert = root?.inert ?? false;

    setInputMode("keyboard");

    function handleExternalContact(event: Event) {
      const request = event as CustomEvent<ContactNavigationDetail>;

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

    window.addEventListener(CONTACT_NAVIGATION_EVENT, handleExternalContact);

    window.addEventListener("pointerdown", handlePointerDown, true);

    window.addEventListener("keydown", handleKeyDown, true);

    window.addEventListener("popstate", handlePopState);

    /* Direct contact URL support. */

    const initialContact = isContactRoute();

    visibleRouteRef.current = initialContact;

    lockHomepage(initialContact);
    lockContactPage(!initialContact);

    document.title = initialContact ? CONTACT_TITLE : HOME_TITLE;

    if (initialContact) {
      restoreRouteFocus(true);
    }

    /* Cleanup */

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
     CONTACT FORM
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
      {/* Existing homepage CTA */}

      <button
        ref={triggerRef}
        type="button"
        className="landing-editorial-cta ctc-aperture"
        aria-label="Let's Connect"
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
          {/* CONTACT PAGE */}

          <section
            ref={pageRef}
            id="ayush-contact-page"
            className="ctc-page"
            aria-labelledby="ctc-page-heading"
            hidden={!isOpen}
          >
            <div ref={panelRef} className="ctc-page-panel" data-native-scroll>
              {/* FULL BRAND HEADER */}

              <header className="ctc-page-header">
                <button
                  type="button"
                  className="ctc-page-brand"
                  onClick={closeContact}
                  aria-label="Ayush Pharma and Engineering — Return home"
                >
                  <img
                    src="/assets/brand/ap-white.png"
                    className="ctc-brand-logo"
                    alt=""
                    draggable={false}
                  />

                  <span className="ctc-brand-divider" aria-hidden="true" />

                  <span className="ctc-brand-wordmark" aria-hidden="true">
                    <span className="ctc-brand-name">Ayush</span>

                    <span className="ctc-brand-subtitle">
                      Pharma &amp; Engineering
                    </span>
                  </span>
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

              {/* MAIN CONTACT CONTENT */}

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
                      conversation<i>.</i>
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

                {/* PROJECT ENQUIRY FORM */}

                <form className="ctc-page-form" onSubmit={handleSubmit}>
                  <div className="ctc-form-heading">
                    <span>01 / PROJECT ENQUIRY</span>

                    <h3>Tell us about your project.</h3>
                  </div>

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

                  <label className="ctc-field">
                    <span>Project requirements *</span>

                    <textarea
                      name="message"
                      placeholder="Tell us about your requirements..."
                      rows={3}
                      required
                    />
                  </label>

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

              {/* COMPACT BOTTOM SIGNATURE */}

              <div className="ctc-page-signature">
                <span>AYUSH PHARMA &amp; ENGINEERING</span>

                <span>PRECISION. QUALITY. DEDICATION.</span>
              </div>
            </div>
          </section>

          {/* GLOBAL TRANSITION CANVAS */}

          <div
            ref={curtainRef}
            className="ctc-transition"
            data-destination="contact"
            data-native-scroll
            tabIndex={-1}
            aria-label="Page transition"
          >
            <div className="ctc-transition-content">
              <div className="ctc-transition-mask">
                <TransitionWord destination="contact" text="CONTACT" />

                <TransitionWord destination="home" text="HOME" />
              </div>
            </div>
          </div>
        </>,

        document.body,
      )}
    </>
  );
}
