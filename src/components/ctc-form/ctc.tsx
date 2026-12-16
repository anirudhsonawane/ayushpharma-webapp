import { useEffect, useRef, useState, type FormEvent } from "react";

import { createPortal } from "react-dom";

import { createContactPageMotion, prefersReducedMotion } from "./ctc-motion";

import "./ctcStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   CONTACT PAGE CONFIGURATION
========================================= */

const CONTACT_EMAIL = "info@ayushpharmaeng.com";

const SERVICES = [
  "Airflow Visualisation / Smoke Study",
  "Aseptic Process Simulation",
  "Airflow Testing",
  "Cleanroom Validation",
  "Technical Consultancy",
  "Other Requirements",
];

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

    /* Close the modal before reverting its
       animation styles to prevent flashing. */

    if (dialog?.open) {
      dialog.close();
    }

    motion?.dispose();

    setIsOpen(false);

    /* Return keyboard focus without moving
       the existing homepage scroll position. */

    trigger?.focus({
      preventScroll: true,
    });
  }

  /* =======================================
     OPEN CONTACT PAGE
  ======================================= */

  function openContact() {
    const trigger = triggerRef.current;

    const dialog = dialogRef.current;

    if (!trigger || !dialog || dialog.open) {
      return;
    }

    motionRef.current?.dispose();

    motionRef.current = null;

    setStatus("");

    /* =====================================
       ACCESSIBLE REDUCED MOTION
    ===================================== */

    if (prefersReducedMotion()) {
      dialog.showModal();

      setIsOpen(true);

      closeRef.current?.focus({
        preventScroll: true,
      });

      return;
    }

    /* =====================================
       PREPARE MASTER ANIMATION
    ===================================== */

    const motion = createContactPageMotion(trigger, dialog, {
      onOpened: () => {
        closeRef.current?.focus({
          preventScroll: true,
        });
      },

      onClosed: finishClose,
    });

    motionRef.current = motion;

    /* Render the dialog in the browser's
       top layer rather than inside the
       existing cascade scroll engine. */

    dialog.showModal();

    const panel = dialog.querySelector<HTMLElement>(".ctc-page-panel");

    if (panel) {
      panel.scrollTop = 0;
    }

    setIsOpen(true);

    motion?.play();
  }

  /* =======================================
     CLOSE CONTACT PAGE
  ======================================= */

  function closeContact() {
    if (!dialogRef.current?.open) {
      return;
    }

    const motion = motionRef.current;

    if (prefersReducedMotion() || !motion) {
      finishClose();

      return;
    }

    motion.reverse();
  }

  /* =======================================
     CLEANUP ON UNMOUNT
  ======================================= */

  useEffect(() => {
    return () => {
      motionRef.current?.dispose();

      motionRef.current = null;

      if (dialogRef.current?.open) {
        dialogRef.current.close();
      }
    };
  }, []);

  /* =======================================
     CONTACT FORM SUBMISSION

     Email-client integration.

     No backend service is assumed.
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
        {/* Independent animated surface */}

        <span className="ctc-surface" aria-hidden="true" />

        <span className="ctc-label">Let’s Connect</span>

        <span className="ctc-icon" aria-hidden="true">
          <span className="ctc-disc" />

          <ArrowIcon />
        </span>
      </button>

      {/* ===================================
          FULL-SCREEN CONTACT PAGE

          Rendered outside landing-page
          and the master cascade viewport.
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
              {/* LEFT — COMPANY INFORMATION */}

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

              {/* RIGHT — CONTACT FORM */}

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

                {/* MESSAGE */}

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
                CONTACT PAGE SIGNATURE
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
