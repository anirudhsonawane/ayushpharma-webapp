import {
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";

import { createPortal } from "react-dom";

import { createContactPageMotion, prefersReducedMotion } from "./ctc-motion";

import "./ctcStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   ROUTE-AWARE CONTACT PAGE
========================================= */

const CONTACT_EMAIL = "info@ayushpharmaeng.com";

const HOME_ROUTE = "/";
const CONTACT_ROUTE = "/contact";

const HOME_TITLE = "Ayush Pharma & Engineering";

const CONTACT_TITLE = "Contact Us | Ayush Pharma & Engineering";

/* =========================================
   HISTORY API CONFIGURATION
========================================= */

const HISTORY_KEY = "__ayushContactSession";

const SESSION_ID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/* =========================================
   SERVICES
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
   CONTACT ROUTE DETECTION
========================================= */

function isContactRoute() {
  const pathname = window.location.pathname.replace(/\/+$/, "");

  return pathname === CONTACT_ROUTE;
}

/* =========================================
   SAFE HISTORY STATE
========================================= */

function getHistoryState(): Record<string, unknown> {
  const state = window.history.state;

  if (state && typeof state === "object" && !Array.isArray(state)) {
    return { ...state };
  }

  return {};
}

/* =========================================
   CUSTOM SVG ARROW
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

/* =========================================
   CLOSE ICON
========================================= */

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
   CONTACT CTA COMPONENT
========================================= */

export default function ContactCTA() {
  const triggerRef = useRef<HTMLButtonElement>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);

  const panelRef = useRef<HTMLDivElement>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);

  const motionRef = useRef<ReturnType<typeof createContactPageMotion>>(null);

  const historyPendingRef = useRef(false);

  const [isOpen, setIsOpen] = useState(false);

  const [status, setStatus] = useState("");

  /* =======================================
     FOCUS MANAGEMENT

     Never automatically focus the Close
     button or any other interactive control.
  ======================================= */

  // Track actual input modality, not programmatic focus.
  function setInputMode(mode: "pointer" | "keyboard") {
    if (triggerRef.current) {
      triggerRef.current.dataset.ctcInput = mode;
    }
    if (dialogRef.current) {
      dialogRef.current.dataset.ctcInput = mode;
    }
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
  }

  // Native dialog autofocus must not select a visible action.
  function openDialog(dialog: HTMLDialogElement) {
    panelRef.current?.setAttribute("autofocus", "");
    dialog.showModal();
    focusContactPanel();
  }

  function focusContactPanel() {
    const panel = panelRef.current;

    if (!panel) {
      return;
    }

    panel.focus({
      preventScroll: true,
    });

    panel.scrollTop = 0;
  }

  function focusContactHeading() {
    const heading = headingRef.current;

    if (!heading) {
      return;
    }

    heading.focus({
      preventScroll: true,
    });
  }

  /* =======================================
     FOCUS AFTER ANIMATION

     Transfer focus to the heading only if
     the visitor has not already focused
     another control using the keyboard.
  ======================================= */

  function focusHeadingAfterReveal() {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    const activeElement = document.activeElement;

    if (!dialog?.open || !isContactRoute()) {
      return;
    }

    if (
      activeElement === panel ||
      activeElement === dialog ||
      !dialog.contains(activeElement)
    ) {
      focusContactHeading();
    }
  }

  /* =======================================
     COMPLETE REVERSE TRANSITION
  ======================================= */

  function finishClose() {
    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    const motion = motionRef.current;

    motionRef.current = null;

    /* Close before reverting animation styles. */

    if (dialog?.open) {
      dialog.close();
    }

    motion?.dispose();

    setIsOpen(false);

    document.title = HOME_TITLE;

    /* Restore homepage keyboard focus. */

    trigger?.focus({
      preventScroll: true,
    });
  }

  /* =======================================
     SHOW CONTACT PAGE

     immediate = true:
     Direct URL or page refresh.

     immediate = false:
     Normal animated navigation.
  ======================================= */

  function showContactPage(immediate = false) {
    const trigger = triggerRef.current;
    const dialog = dialogRef.current;

    if (!trigger || !dialog) {
      return;
    }

    document.title = CONTACT_TITLE;

    /* =====================================
       INTERRUPTED REVERSE ANIMATION
    ===================================== */

    if (dialog.open) {
      const currentMotion = motionRef.current;

      if (currentMotion?.timeline.reversed()) {
        currentMotion.play();
      }

      return;
    }

    /* Reset previous animation context. */

    motionRef.current?.dispose();

    motionRef.current = null;

    setStatus("");

    /* =====================================
       REDUCED MOTION SUPPORT
    ===================================== */

    if (prefersReducedMotion()) {
      openDialog(dialog);

      setIsOpen(true);

      focusContactHeading();

      return;
    }

    /* =====================================
       CREATE GSAP MASTER TIMELINE
    ===================================== */

    const motion = createContactPageMotion(trigger, dialog, {
      onOpened: () => {
        focusHeadingAfterReveal();
      },

      onClosed: finishClose,
    });

    motionRef.current = motion;

    /* =====================================
       OPEN NATIVE FULL-SCREEN DIALOG
    ===================================== */

    openDialog(dialog);

    setIsOpen(true);

    /* =====================================
       DIRECT URL / REFRESH
    ===================================== */

    if (immediate) {
      if (motion) {
        motion.timeline.progress(1, true).pause();
      }

      focusContactHeading();

      return;
    }

    /* =====================================
       NORMAL MAGNETIC APERTURE TRANSITION
    ===================================== */

    if (motion) {
      motion.play();
    } else {
      focusContactHeading();
    }
  }

  /* =======================================
     HIDE CONTACT PAGE
  ======================================= */

  function hideContactPage() {
    document.title = HOME_TITLE;

    if (!dialogRef.current?.open) {
      return;
    }

    const motion = motionRef.current;

    if (prefersReducedMotion() || !motion) {
      finishClose();

      return;
    }

    if (motion.timeline.reversed()) {
      return;
    }

    motion.reverse();
  }

  /* =======================================
     SYNCHRONIZE UI WITH CURRENT URL
  ======================================= */

  function syncRoute(immediate = false) {
    if (isContactRoute()) {
      showContactPage(immediate);
    } else {
      hideContactPage();
    }
  }

  /* =======================================
     OPEN CONTACT ROUTE

     Homepage → /contact

     No browser reload.
  ======================================= */

  function openContact(event: MouseEvent<HTMLButtonElement>) {
    if (historyPendingRef.current || dialogRef.current?.open) {
      return;
    }

    setInputMode(event.detail === 0 ? "keyboard" : "pointer");

    if (!isContactRoute()) {
      window.history.pushState(
        {
          ...getHistoryState(),

          [HISTORY_KEY]: SESSION_ID,
        },

        "",

        CONTACT_ROUTE,
      );
    }

    syncRoute(false);
  }

  /* =======================================
     CLOSE CONTACT ROUTE
  ======================================= */

  function closeContact(event?: MouseEvent<HTMLButtonElement>) {
    if (event) {
      setInputMode(event.detail === 0 ? "keyboard" : "pointer");
    }

    if (historyPendingRef.current) {
      return;
    }

    if (!isContactRoute()) {
      hideContactPage();

      return;
    }

    const state = getHistoryState();

    /* =====================================
       CONTACT OPENED FROM HOMEPAGE
    ===================================== */

    if (state[HISTORY_KEY] === SESSION_ID) {
      historyPendingRef.current = true;

      window.history.back();

      return;
    }

    /* =====================================
       DIRECT CONTACT URL OR REFRESH
    ===================================== */

    delete state[HISTORY_KEY];

    window.history.replaceState(
      state,

      "",

      HOME_ROUTE,
    );

    syncRoute(false);
  }

  /* =======================================
     BROWSER BACK / FORWARD SUPPORT
  ======================================= */

  useLayoutEffect(() => {
    const handlePopState = () => {
      historyPendingRef.current = false;

      syncRoute(false);
    };

    setInputMode("pointer");
    window.addEventListener("pointerdown", handlePointerDown, true);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("popstate", handlePopState);

    /* Initial route synchronization. */

    syncRoute(true);

    /* =====================================
       CLEANUP
    ===================================== */

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown, true);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("popstate", handlePopState);

      historyPendingRef.current = false;

      const dialog = dialogRef.current;

      if (dialog?.open) {
        dialog.close();
      }

      motionRef.current?.dispose();

      motionRef.current = null;

      document.title = HOME_TITLE;
    };
  }, []);

  /* =======================================
     CONTACT FORM SUBMISSION

     Existing mailto functionality retained.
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
          HOMEPAGE MAGNETIC CTA
      =================================== */}

      <button
        ref={triggerRef}
        type="button"
        className="landing-editorial-cta ctc-aperture"
        aria-label="Let’s Connect"
        aria-haspopup="dialog"
        aria-controls="ayush-contact-page"
        aria-expanded={isOpen}
        onClick={openContact}
      >
        <span className="ctc-surface" aria-hidden="true" />

        <span className="ctc-label">Let’s Connect</span>

        <span className="ctc-icon" aria-hidden="true">
          <span className="ctc-disc" />

          <ArrowIcon />
        </span>
      </button>

      {/* ===================================
          ROUTE-AWARE CONTACT PAGE
      =================================== */}

      {createPortal(
        <dialog
          ref={dialogRef}
          id="ayush-contact-page"
          className="ctc-page"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ctc-page-heading"
          onCancel={(event) => {
            event.preventDefault();

            closeContact();
          }}
        >
          {/* =================================
              NON-INTERACTIVE FOCUS TARGET

              Prevent automatic focus on
              the Close button.
          ================================= */}

          <div
            ref={panelRef}
            tabIndex={-1}
            className="ctc-page-panel"
            data-native-scroll
          >
            {/* ===============================
                CONTACT NAVIGATION
            =============================== */}

            <header className="ctc-page-header" data-ctc-reveal>
              <button
                type="button"
                className="ctc-page-brand"
                onClick={closeContact}
                aria-label="Return to homepage"
              >
                <img
                  src="/assets/brand/ap-white.png"
                  alt="Ayush Pharma & Engineering"
                />
              </button>

              <span className="ctc-page-index">CONTACT / 01</span>

              {/* =============================
                  CORRECTED CLOSE BUTTON

                  No headingRef.
                  No automatic focus.
                  Proper button semantics.
              ============================= */}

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

            {/* ===============================
                CONTACT EDITORIAL GRID
            =============================== */}

            <main className="ctc-page-main">
              {/* LEFT — EDITORIAL CONTENT */}

              <div className="ctc-page-editorial">
                <p className="ctc-page-eyebrow" data-ctc-reveal>
                  THE NEXT STEP IS YOURS.
                </p>

                {/* ===========================
                    CORRECT HEADING REFERENCE

                    Automatic focus is applied
                    here after the page reveal.
                =========================== */}

                <h2
                  ref={headingRef}
                  tabIndex={-1}
                  id="ctc-page-heading"
                  className="ctc-page-heading"
                  data-ctc-reveal
                >
                  Let’s start a
                  <span>
                    conversation
                    <i>.</i>
                  </span>
                </h2>

                <p className="ctc-page-description" data-ctc-reveal>
                  Built on experience. Driven by excellence. Let’s discuss your
                  pharmaceutical engineering and validation requirements.
                </p>

                <div className="ctc-page-email" data-ctc-reveal>
                  <span>DIRECT ENQUIRIES</span>

                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>

                  <p>Maharashtra, India</p>
                </div>
              </div>

              {/* =============================
                  RIGHT — CONTACT FORM
              ============================= */}

              <form className="ctc-page-form" onSubmit={handleSubmit}>
                <div className="ctc-form-heading" data-ctc-reveal>
                  <span>01 / PROJECT ENQUIRY</span>

                  <h3>Tell us about your project.</h3>
                </div>

                {/* NAME AND EMAIL */}

                <div className="ctc-form-row" data-ctc-reveal>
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

                <div className="ctc-form-row" data-ctc-reveal>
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

                <label className="ctc-field" data-ctc-reveal>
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

                <label className="ctc-field" data-ctc-reveal>
                  <span>Project requirements *</span>

                  <textarea
                    name="message"
                    placeholder="Tell us about your requirements..."
                    rows={3}
                    required
                  />
                </label>

                {/* SUBMIT BUTTON */}

                <div className="ctc-form-actions" data-ctc-reveal>
                  <button type="submit" className="ctc-submit">
                    <span>Send enquiry</span>

                    <ArrowIcon />
                  </button>

                  <p>Opens your email application with the enquiry details.</p>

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

            {/* ===============================
                CONTACT SIGNATURE
            =============================== */}

            <div className="ctc-page-signature">
              <span>AYUSH PHARMA &amp; ENGINEERING</span>

              <span>PRECISION. QUALITY. DEDICATION.</span>
            </div>
          </div>
        </dialog>,

        document.body,
      )}
    </>
  );
}
