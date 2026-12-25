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
import "./ctc-close-motion.css";
import "./ctc-validation-motion.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   LET'S TALK
   EDITORIAL CONTACT EXPERIENCE

   CONTACT → CLOSE
   KINETIC NAVIGATION
========================================= */

const CONTACT_EMAIL = "info@ayushpharmaeng.com";

const CONTACT_PHONES = [
  {
    label: "+91 93701 11116",
    href: "tel:+919370111116",
  },
  {
    label: "+91 93702 22223",
    href: "tel:+919370222223",
  },
];

const HOME_ROUTE = "/";
const CONTACT_ROUTE = "/contact";

const HOME_TITLE = "Ayush Pharma & Engineering";

const CONTACT_TITLE = "Contact Us | Ayush Pharma & Engineering";

const CONTACT_NAVIGATION_EVENT = "ayush:open-contact";

const HISTORY_KEY = "__ayushContactSession";

const VALIDATION_HOLD_MS = 1450;
const VALIDATION_CLOSE_MS = 600;

const EMAIL_IN_TEXT_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

const SESSION_ID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

type InputMode = "pointer" | "keyboard";

type ValidationStage = "closed" | "opening" | "open" | "closing";

interface ContactNavigationDetail {
  trigger?: HTMLElement;
  inputMode?: InputMode;
}

interface InvalidFieldsState {
  message: boolean;
  email: boolean;
  privacy: boolean;
}

/* =========================================
   ROUTE & VALIDATION UTILITIES
========================================= */

function isContactRoute() {
  return window.location.pathname.replace(/\/+$/, "") === CONTACT_ROUTE;
}

function hasValidEmail(text: string) {
  return EMAIL_IN_TEXT_REGEX.test(text);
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
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* =========================================
   KINETIC CONTACT CLOSE BUTTON

   DEFAULT:
   ● CONTACT

   HOVER:
   × CLOSE

   CSS handles the complete reversible
   icon and typography animation.
========================================= */

function KineticCloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      className="ctc-kinetic-close"
      onClick={onClose}
      aria-label="Close contact page"
    >
      {/* DOT → CROSS */}

      <span className="ctc-kinetic-symbol" aria-hidden="true">
        <span className="ctc-kinetic-dot" />

        <span className="ctc-kinetic-cross">
          <CloseIcon />
        </span>
      </span>

      {/* CONTACT → CLOSE */}

      <span className="ctc-kinetic-mask" aria-hidden="true">
        <span className="ctc-kinetic-contact">CONTACT</span>

        <span className="ctc-kinetic-label-close">CLOSE</span>
      </span>
    </button>
  );
}

/* =========================================
   RESPONSIVE MONUMENTAL TYPOGRAPHY

   Uses the actual Soiren glyph widths.

   LET'S fills the left column.
   TALK fills the right column.
========================================= */

function useMonumentalTypography(page: HTMLElement | null, active: boolean) {
  useLayoutEffect(() => {
    if (!page || !active) {
      return;
    }

    let disposed = false;

    let frame = 0;

    const wrappers = Array.from(
      page.querySelectorAll<HTMLElement>("[data-monumental-wrapper]"),
    );

    function fitTypography() {
      if (disposed) {
        return;
      }

      const mobile = window.matchMedia("(max-width: 760px)").matches;

      wrappers.forEach((wrapper) => {
        const word = wrapper.querySelector<HTMLElement>(
          "[data-monumental-word]",
        );

        if (!word) {
          return;
        }

        const availableWidth = wrapper.clientWidth;

        if (availableWidth <= 0) {
          return;
        }

        const variant = wrapper.dataset.monumentalWrapper;

        /* Measure at a known reference size. */

        const referenceSize = 100;

        word.style.fontSize = `${referenceSize}px`;

        const measuredWidth = word.getBoundingClientRect().width;

        if (!Number.isFinite(measuredWidth) || measuredWidth <= 0) {
          word.style.removeProperty("font-size");

          return;
        }

        const fittedSize =
          (availableWidth / measuredWidth) * referenceSize * 0.985;

        const heightLimit =
          window.innerHeight * (variant === "lets" ? 0.27 : 0.34);

        const finalSize = mobile
          ? fittedSize
          : Math.min(fittedSize, heightLimit);

        word.style.fontSize = `${Math.max(24, finalSize)}px`;
      });
    }

    function scheduleFit() {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(fitTypography);
    }

    /* Initial typography fitting. */

    fitTypography();

    /* Recalculate after Soiren loads. */

    if ("fonts" in document) {
      document.fonts
        .load('400 100px "Soiren"')
        .then(() => {
          if (!disposed) {
            scheduleFit();
          }
        })
        .catch(() => {
          if (!disposed) {
            scheduleFit();
          }
        });
    }

    /* Responsive typography observer. */

    const observer = new ResizeObserver(scheduleFit);

    wrappers.forEach((wrapper) => {
      observer.observe(wrapper);
    });

    window.addEventListener("resize", scheduleFit, { passive: true });

    return () => {
      disposed = true;

      cancelAnimationFrame(frame);

      observer.disconnect();

      window.removeEventListener("resize", scheduleFit);
    };
  }, [page, active]);
}

/* =========================================
   TRANSITION BRAND HEADER

   The AP logo remains exclusive to
   the route transition curtain.
========================================= */

function TransitionBrand() {
  return (
    <div className="ctc-curtain-header" aria-hidden="true">
      <div className="ctc-curtain-brand">
        <img
          src="/assets/brand/ap-white.png"
          alt=""
          className="ctc-curtain-logo"
          draggable={false}
        />

        <span className="ctc-curtain-brand-divider" />

        <div className="ctc-curtain-wordmark">
          <span className="ctc-curtain-brand-name">Ayush</span>

          <span className="ctc-curtain-brand-subtitle">
            Pharma &amp; Engineering
          </span>
        </div>
      </div>

      <div className="ctc-curtain-status">
        <span className="ctc-curtain-status-dot" />

        <span>TRANSITION</span>
      </div>
    </div>
  );
}

/* =========================================
   TRANSITION DESTINATION WORD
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
      <span className="ctc-transition-letter">{text}</span>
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

  const messageRef = useRef<HTMLTextAreaElement>(null);

  const curtainRef = useRef<HTMLDivElement>(null);

  const originRef = useRef<HTMLElement | null>(null);

  const timelineRef = useRef<ReturnType<
    typeof playContactRouteTransition
  > | null>(null);

  const visibleRouteRef = useRef(isContactRoute());

  const busyRef = useRef(false);

  const historyPendingRef = useRef(false);

  const inputModeRef = useRef<InputMode>("keyboard");

  const validationStageRef = useRef<ValidationStage>("closed");

  const validationFrameRef = useRef<number | null>(null);

  const validationHoldTimerRef = useRef<number | null>(null);

  const validationCloseTimerRef = useRef<number | null>(null);

  const [isOpen, setIsOpen] = useState(isContactRoute);

  const [pageElement, setPageElement] = useState<HTMLElement | null>(null);

  const [message, setMessage] = useState("");

  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const [privacyOpen, setPrivacyOpen] = useState(false);

  const [status, setStatus] = useState("");

  const [validationStage, setValidationStage] =
    useState<ValidationStage>("closed");

  const [validationLabel, setValidationLabel] = useState("REQUIRED FIELD");

  const [invalidFields, setInvalidFields] = useState<InvalidFieldsState>({
    message: false,
    email: false,
    privacy: false,
  });

  /* =======================================
     SOIREN TYPOGRAPHY FITTING
  ======================================= */

  useMonumentalTypography(pageElement, isOpen);

  /* =======================================
     VALIDATION STAGE CONTROLLER
  ======================================= */

  function setStage(next: ValidationStage) {
    validationStageRef.current = next;
    setValidationStage(next);
  }

  function clearValidationTimers() {
    if (validationFrameRef.current !== null) {
      cancelAnimationFrame(validationFrameRef.current);
      validationFrameRef.current = null;
    }

    if (validationHoldTimerRef.current !== null) {
      window.clearTimeout(validationHoldTimerRef.current);
      validationHoldTimerRef.current = null;
    }

    if (validationCloseTimerRef.current !== null) {
      window.clearTimeout(validationCloseTimerRef.current);
      validationCloseTimerRef.current = null;
    }
  }

  function resetValidationImmediately() {
    clearValidationTimers();
    setStage("closed");
    setInvalidFields({
      message: false,
      email: false,
      privacy: false,
    });
  }

  function beginClosingValidation() {
    clearValidationTimers();

    if (validationStageRef.current === "closed") {
      setInvalidFields({
        message: false,
        email: false,
        privacy: false,
      });
      return;
    }

    setStage("closing");

    validationCloseTimerRef.current = window.setTimeout(() => {
      validationCloseTimerRef.current = null;
      setStage("closed");
      setInvalidFields({
        message: false,
        email: false,
        privacy: false,
      });
    }, VALIDATION_CLOSE_MS);
  }

  function triggerValidationFeedback(
    missingMessage: boolean,
    missingEmail: boolean,
    missingPrivacy: boolean,
  ) {
    clearValidationTimers();
    setStatus("");
    setPrivacyOpen(false);

    if (missingMessage) {
      setValidationLabel("REQUIRED FIELD");
    } else if (missingEmail) {
      setValidationLabel("DON'T FORGET YOUR EMAIL");
    } else {
      setValidationLabel("REQUIRED FIELD");
    }

    setInvalidFields({
      message: missingMessage,
      email: missingEmail,
      privacy: missingPrivacy,
    });

    const scheduleHold = () => {
      validationHoldTimerRef.current = window.setTimeout(() => {
        validationHoldTimerRef.current = null;
        beginClosingValidation();
      }, VALIDATION_HOLD_MS);
    };

    if (validationStageRef.current === "closed") {
      setStage("opening");

      validationFrameRef.current = requestAnimationFrame(() => {
        validationFrameRef.current = null;
        setStage("open");
        scheduleHold();
      });

      return;
    }

    setStage("open");
    scheduleHold();
  }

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

     Executes while the entire viewport
     is covered by the transition.
  ======================================= */

  function exchangePage(contact: boolean) {
    visibleRouteRef.current = contact;

    flushSync(() => {
      setIsOpen(contact);

      setPrivacyOpen(false);

      if (contact) {
        setStatus("");
      }

      resetValidationImmediately();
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

    /* Reduced-motion accessibility. */

    if (!curtain || prefersRouteReducedMotion()) {
      exchangePage(contact);

      finishTransition();

      return;
    }

    const destination: ContactDestination = contact ? "contact" : "home";

    timelineRef.current = playContactRouteTransition(curtain, {
      destination,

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

     Triggered by the HOME link,
     CONTACT → CLOSE kinetic button,
     or Escape key.

     Existing upward editorial curtain
     animation remains unchanged.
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

    setPageElement(pageRef.current);

    setInputMode("keyboard");

    /* External contact navigation. */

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

    /* Pointer input tracking. */

    function handlePointerDown() {
      setInputMode("pointer");
    }

    /* Keyboard navigation and Escape. */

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

        if (
          validationStageRef.current === "opening" ||
          validationStageRef.current === "open"
        ) {
          beginClosingValidation();
          return;
        }

        closeContact();
      }
    }

    /* Browser Back and Forward. */

    function handlePopState() {
      historyPendingRef.current = false;

      syncRoute();
    }

    window.addEventListener(CONTACT_NAVIGATION_EVENT, handleExternalContact);

    window.addEventListener("pointerdown", handlePointerDown, true);

    window.addEventListener("keydown", handleKeyDown, true);

    window.addEventListener("popstate", handlePopState);

    /* Direct /contact URL support. */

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

      clearValidationTimers();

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
     LETTER SUBMISSION

     Existing mailto workflow.
     No backend service required.
  ======================================= */

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const enquiry = message.trim();
    const missingMessage = enquiry.length === 0;
    const missingEmail = !missingMessage && !hasValidEmail(enquiry);
    const missingPrivacy = !acceptedPrivacy;

    if (missingMessage || missingEmail || missingPrivacy) {
      triggerValidationFeedback(missingMessage, missingEmail, missingPrivacy);
      return;
    }

    resetValidationImmediately();

    const subject = "Project enquiry — Ayush Pharma & Engineering";

    const body = ["Dear Ayush Pharma & Engineering,", "", enquiry].join("\n");

    const mailto =
      `mailto:${CONTACT_EMAIL}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    setStatus("Your enquiry is ready to send in your email application.");

    window.location.href = mailto;
  }

  return (
    <>
      {/* ===================================
          EXISTING HOMEPAGE CTA
      =================================== */}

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
          {/* ===============================
              EDITORIAL CONTACT PAGE
          =============================== */}

          <section
            ref={pageRef}
            id="ayush-contact-page"
            className="ctc-page"
            aria-label="Let's Talk — Contact Ayush Pharma"
            data-validation-stage={validationStage}
            hidden={!isOpen}
            onClick={() => {
              if (validationStageRef.current === "open") {
                beginClosingValidation();
              }
            }}
          >
            <div ref={panelRef} className="ctc-page-panel" data-native-scroll>
              <div className="ctc-contact-layout">
                {/* =========================
                    LEFT EDITORIAL COLUMN
                ========================= */}

                <aside className="ctc-contact-sidebar">
                  {/* Monumental LET'S */}

                  <div
                    className="ctc-lets-wrapper"
                    data-monumental-wrapper="lets"
                  >
                    <span
                      className="ctc-monumental-lets"
                      data-monumental-word
                      aria-hidden="true"
                    >
                      Let’s
                    </span>
                  </div>

                  {/* Horizontal divider */}

                  <div className="ctc-sidebar-rule" aria-hidden="true" />

                  {/* Address and contact information */}

                  <div className="ctc-sidebar-information">
                    <address className="ctc-sidebar-address">
                      <br />
                      Chhatrapati Sambhaji Nagar — 431001,
                      <br />
                      Maharashtra, India.
                    </address>

                    <div className="ctc-sidebar-links">
                      <div className="ctc-sidebar-phone">
                        <span>phone. </span>

                        <div className="ctc-phone-numbers">
                          {CONTACT_PHONES.map((phone) => (
                            <a key={phone.href} href={phone.href}>
                              {phone.label}
                            </a>
                          ))}
                        </div>
                      </div>

                      <div className="ctc-sidebar-email">
                        <span>mail. </span>

                        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                      </div>
                    </div>
                  </div>

                  {/* Minimal copyright */}

                  <div className="ctc-sidebar-copyright">© 2026</div>
                </aside>

                {/* =========================
                    RIGHT EDITORIAL COLUMN
                ========================= */}

                <div className="ctc-contact-main">
                  {/* =======================
                      EDITORIAL NAVIGATION

                      New kinetic close button.

                      ● CONTACT → × CLOSE
                  ======================= */}

                  <header className="ctc-editorial-nav">
                    <button
                      type="button"
                      className="ctc-home-link"
                      onClick={closeContact}
                    >
                      HOME
                    </button>

                    <span className="ctc-nav-company">
                      AYUSH PHARMA &amp; ENGINEERING
                    </span>

                    <div className="ctc-nav-end">
                      <KineticCloseButton onClose={closeContact} />
                    </div>
                  </header>

                  {/* =======================
                      LETTER-STYLE ENQUIRY
                  ======================= */}

                  <form
                    className="ctc-letter-form"
                    onSubmit={handleSubmit}
                    noValidate
                  >
                    <div className="ctc-letter-content">
                      <h2
                        ref={headingRef}
                        tabIndex={-1}
                        className="ctc-letter-greeting"
                        id="ctc-page-heading"
                      >
                        Dear Ayush Pharma &amp; Engineering,
                      </h2>

                      <textarea
                        ref={messageRef}
                        className="ctc-letter-textarea"
                        name="enquiry"
                        aria-label="Your name, email, company and project requirements"
                        aria-invalid={
                          invalidFields.message ||
                          invalidFields.email ||
                          undefined
                        }
                        data-invalid={
                          invalidFields.message ? "true" : undefined
                        }
                        placeholder={
                          "Drop us a line with your name, email, company and requirements.\nWe look forward to hearing from you and exploring how we can work together."
                        }
                        value={message}
                        onChange={(event) => {
                          const nextValue = event.target.value;

                          setMessage(nextValue);

                          setStatus("");

                          if (
                            (invalidFields.message &&
                              nextValue.trim().length > 0) ||
                            (invalidFields.email && hasValidEmail(nextValue))
                          ) {
                            setInvalidFields((prev) => ({
                              ...prev,
                              message:
                                prev.message && nextValue.trim().length === 0,
                              email: prev.email && !hasValidEmail(nextValue),
                            }));
                          }
                        }}
                        spellCheck
                        required
                        data-native-scroll
                      />
                    </div>

                    {/* =====================
                        PRIVACY AND SEND
                    ===================== */}

                    <div className="ctc-letter-actions">
                      <div className="ctc-privacy-area">
                        {/* Circular privacy checkbox */}

                        <div
                          className="ctc-privacy-control"
                          data-invalid={
                            invalidFields.privacy ? "true" : undefined
                          }
                        >
                          <label className="ctc-privacy-checkbox">
                            <input
                              type="checkbox"
                              name="privacy"
                              checked={acceptedPrivacy}
                              aria-invalid={invalidFields.privacy || undefined}
                              onChange={(event) => {
                                const checked = event.target.checked;

                                setAcceptedPrivacy(checked);

                                setStatus("");

                                if (invalidFields.privacy && checked) {
                                  setInvalidFields((prev) => ({
                                    ...prev,
                                    privacy: false,
                                  }));
                                }
                              }}
                              aria-label="Accept the privacy notice"
                              required
                            />

                            <span>ACCEPT</span>
                          </label>

                          <button
                            type="button"
                            className="ctc-privacy-link"
                            aria-expanded={privacyOpen}
                            aria-controls="ctc-privacy-notice"
                            onClick={() => {
                              setPrivacyOpen((current) => !current);
                            }}
                          >
                            PRIVACY
                          </button>
                        </div>

                        {/* Inline privacy notice */}

                        <div
                          className="ctc-privacy-notice"
                          id="ctc-privacy-notice"
                          hidden={!privacyOpen}
                        >
                          Your enquiry opens in your email application. Review
                          the information before sending it to Ayush Pharma
                          &amp; Engineering. Please avoid including confidential
                          or sensitive information.
                        </div>
                      </div>

                      {/* SEND EMAIL */}

                      <button type="submit" className="ctc-letter-submit">
                        <span>SEND EMAIL</span>
                      </button>
                    </div>

                    {/* Submission feedback */}

                    <p
                      className="ctc-letter-status"
                      role="status"
                      aria-live="polite"
                    >
                      {status}
                    </p>
                  </form>

                  {/* =======================
                      MONUMENTAL TALK

                      Original Soiren font.
                  ======================= */}

                  <div
                    className="ctc-talk-wrapper"
                    data-monumental-wrapper="talk"
                  >
                    <span
                      className="ctc-monumental-talk"
                      data-monumental-word
                      aria-hidden="true"
                    >
                      TALK
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ===========================
                REQUIRED FIELD NOTICE
            =========================== */}

            <div
              className="ctc-validation-banner"
              role="alert"
              aria-live="assertive"
              aria-hidden={validationStage !== "open"}
            >
              <span className="ctc-validation-dot" aria-hidden="true" />
              <span>{validationLabel}</span>
            </div>
          </section>

          {/* ===============================
              GLOBAL ROUTE TRANSITION

              Existing Editorial Curtain.
              Bottom-to-top entry and exit.
          =============================== */}

          <div
            ref={curtainRef}
            className="ctc-transition ctc-editorial-curtain"
            data-destination="contact"
            data-native-scroll
            tabIndex={-1}
            aria-label="Page transition"
          >
            <TransitionBrand />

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
