import { useLayoutEffect, useRef, useState, type FormEvent } from "react";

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

   Identify contact entries created by
   this particular application session.

   This prevents direct contact visits
   from accidentally navigating away
   from the website when closed.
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

  const closeRef = useRef<HTMLButtonElement>(null);

  const motionRef = useRef<ReturnType<typeof createContactPageMotion>>(null);

  /* Prevent duplicate history navigation. */

  const historyPendingRef = useRef(false);

  const [isOpen, setIsOpen] = useState(false);

  const [status, setStatus] = useState("");

  /* =======================================
     COMPLETE REVERSE TRANSITION
  ======================================= */

  function finishClose() {
    const dialog = dialogRef.current;

    const trigger = triggerRef.current;

    const motion = motionRef.current;

    motionRef.current = null;

    /* Close the native dialog before
       reverting its animation styles. */

    if (dialog?.open) {
      dialog.close();
    }

    motion?.dispose();

    setIsOpen(false);

    document.title = HOME_TITLE;

    /* Restore focus without moving
       the underlying homepage. */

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
       HANDLE INTERRUPTED REVERSE MOTION

       Browser Forward can be pressed
       while the reverse timeline plays.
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
      dialog.showModal();

      setIsOpen(true);

      const panel = dialog.querySelector<HTMLElement>(".ctc-page-panel");

      if (panel) {
        panel.scrollTop = 0;
      }

      closeRef.current?.focus({
        preventScroll: true,
      });

      return;
    }

    /* =====================================
       CREATE GSAP MASTER TIMELINE
    ===================================== */

    const motion = createContactPageMotion(trigger, dialog, {
      onOpened: () => {
        if (!isContactRoute()) {
          return;
        }

        closeRef.current?.focus({
          preventScroll: true,
        });
      },

      onClosed: finishClose,
    });

    motionRef.current = motion;

    /* =====================================
       OPEN NATIVE FULL-SCREEN DIALOG
    ===================================== */

    dialog.showModal();

    setIsOpen(true);

    const panel = dialog.querySelector<HTMLElement>(".ctc-page-panel");

    if (panel) {
      panel.scrollTop = 0;
    }

    /* =====================================
       DIRECT URL / REFRESH

       Display the completed contact page
       immediately, without replaying
       the homepage button animation.

       Retain the timeline so the reverse
       transition can still be played.
    ===================================== */

    if (immediate) {
      if (motion) {
        motion.timeline.progress(1, true).pause();
      }

      closeRef.current?.focus({
        preventScroll: true,
      });

      return;
    }

    /* =====================================
       NORMAL MAGNETIC APERTURE TRANSITION
    ===================================== */

    if (motion) {
      motion.play();
    } else {
      closeRef.current?.focus({
        preventScroll: true,
      });
    }
  }

  /* =======================================
     HIDE CONTACT PAGE

     Reverse the existing GSAP timeline.

     Does not directly alter browser
     history. Route synchronization
     owns the navigation state.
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

  function openContact() {
    if (historyPendingRef.current || dialogRef.current?.open) {
      return;
    }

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

    /* pushState does not emit popstate,
       so synchronize manually. */

    syncRoute(false);
  }

  /* =======================================
     CLOSE CONTACT ROUTE
  ======================================= */

  function closeContact() {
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

       Use the browser history entry.

       Browser Forward can reopen
       the contact page afterwards.
    ===================================== */

    if (state[HISTORY_KEY] === SESSION_ID) {
      historyPendingRef.current = true;

      window.history.back();

      return;
    }

    /* =====================================
       DIRECT CONTACT URL OR REFRESH

       Return to homepage without
       leaving the website or adding
       an unnecessary history entry.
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

     Layout effect also handles direct
     contact visits before browser paint.
  ======================================= */

  useLayoutEffect(() => {
    const handlePopState = () => {
      historyPendingRef.current = false;

      syncRoute(false);
    };

    window.addEventListener("popstate", handlePopState);

    /* Initial route synchronization. */

    syncRoute(true);

    /* =====================================
       CLEANUP
    ===================================== */

    return () => {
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

     Current mailto implementation retained.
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

          Native dialog + React portal.

          Independent from the existing
          master GSAP scroll controller.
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
          <div className="ctc-page-panel" data-native-scroll>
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

              <button
                ref={closeRef}
                type="button"
                className="ctc-page-close"
                aria-label="Close contact page"
                onClick={closeContact}
              >
                <span>Close</span>

                <span className="ctc-close-icon">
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

                <h2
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
