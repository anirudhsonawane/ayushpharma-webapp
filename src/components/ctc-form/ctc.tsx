import {
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { createPortal, flushSync } from "react-dom";

import { initializeLandingMotion } from "../landing-pg/landing-motion";

import {
  playContactRouteTransition,
  resetContactRouteTransition,
  prefersRouteReducedMotion,
  type ContactDestination,
} from "./ctc-route-motion";
import { applyRouteSeo } from "../../utils/seo";

import "./ctcStyle.css";
import "./ctc-close-motion.css";
import "./ctc-validation-motion.css";
import "./ctc-send-motion.css";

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

const SEND_TILT_HOLD_MS = 680;
const SEND_LAUNCH_MS = 740;

const INTRO_PREP_PAINT_FRAMES = 2;
const INTRO_PLAY_DELAY_MS = 120;
const INTRO_OVERLAY_FADE_MS = 580;
const INTRO_REPLAY_FALLBACK_MS = 10000;

const EMAIL_IN_TEXT_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

const SESSION_ID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

type InputMode = "pointer" | "keyboard";

type ValidationStage = "closed" | "opening" | "open" | "closing";

type SendStage = "idle" | "preparing" | "tilting" | "launching" | "sent";

type HomeExitStage = "idle" | "preparing" | "fading";

type LandingMotionController = ReturnType<typeof initializeLandingMotion>;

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

  const sentFollowRef = useRef<HTMLDivElement>(null);

  const sentHomeButtonRef = useRef<HTMLButtonElement>(null);

  const timelineRef = useRef<ReturnType<
    typeof playContactRouteTransition
  > | null>(null);

  const introReplayActiveRef = useRef(false);

  const introReplayMotionRef = useRef<LandingMotionController | null>(null);

  const introReplayFrameRef = useRef<number | null>(null);

  const introReplayStartTimerRef = useRef<number | null>(null);

  const introReplayFadeTimerRef = useRef<number | null>(null);

  const introReplayFallbackRef = useRef<number | null>(null);

  const homeExitStageRef = useRef<HomeExitStage>("idle");

  const visibleRouteRef = useRef(isContactRoute());

  const busyRef = useRef(false);

  const historyPendingRef = useRef(false);

  const inputModeRef = useRef<InputMode>("keyboard");

  const validationStageRef = useRef<ValidationStage>("closed");

  const validationFrameRef = useRef<number | null>(null);

  const validationHoldTimerRef = useRef<number | null>(null);

  const validationCloseTimerRef = useRef<number | null>(null);

  const sendStageRef = useRef<SendStage>("idle");

  const sendFrameRef = useRef<number | null>(null);

  const sendTiltTimerRef = useRef<number | null>(null);

  const sendLaunchTimerRef = useRef<number | null>(null);

  const followPosRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  const followVisibleRef = useRef(false);

  const followRafRef = useRef<number | null>(null);

  const submittingRef = useRef(false);

  const [isOpen, setIsOpen] = useState(isContactRoute);

  const [pageElement, setPageElement] = useState<HTMLElement | null>(null);

  const [message, setMessage] = useState("");

  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const [privacyOpen, setPrivacyOpen] = useState(false);

  const [websiteField, setWebsiteField] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [status, setStatus] = useState("");

  const [validationStage, setValidationStage] =
    useState<ValidationStage>("closed");

  const [validationLabel, setValidationLabel] = useState("REQUIRED FIELD");

  const [sendStage, setSendStage] = useState<SendStage>("idle");

  const [homeExitStage, setHomeExitStage] = useState<HomeExitStage>("idle");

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
     SMOOTH HOMEPAGE PRELOADER REPLAY
  ======================================= */

  function setCurrentHomeExitStage(next: HomeExitStage) {
    homeExitStageRef.current = next;
    setHomeExitStage(next);
  }

  function clearIntroReplayTimers() {
    if (introReplayFrameRef.current !== null) {
      cancelAnimationFrame(introReplayFrameRef.current);
      introReplayFrameRef.current = null;
    }

    if (introReplayStartTimerRef.current !== null) {
      window.clearTimeout(introReplayStartTimerRef.current);
      introReplayStartTimerRef.current = null;
    }

    if (introReplayFadeTimerRef.current !== null) {
      window.clearTimeout(introReplayFadeTimerRef.current);
      introReplayFadeTimerRef.current = null;
    }

    if (introReplayFallbackRef.current !== null) {
      window.clearTimeout(introReplayFallbackRef.current);
      introReplayFallbackRef.current = null;
    }
  }

  function hideContactOverlayAfterFade(clearForm: boolean) {
    flushSync(() => {
      setIsOpen(false);
      setPrivacyOpen(false);
      setCurrentHomeExitStage("idle");
      resetValidationImmediately();
      resetSendImmediately(clearForm);
    });
  }

  function finishIntroReplay(announce = true) {
    if (!introReplayActiveRef.current) {
      return;
    }

    introReplayActiveRef.current = false;

    clearIntroReplayTimers();

    const motion = introReplayMotionRef.current;
    introReplayMotionRef.current = null;

    if (motion) {
      try {
        motion.dispose();
      } catch (error) {
        console.warn("Preloader replay cleanup:", error);
      }
    }

    document.documentElement.classList.remove("is-loading", "is-kinetic-ready");

    if (announce && homeExitStageRef.current !== "idle") {
      hideContactOverlayAfterFade(sendStageRef.current !== "idle");
    }

    if (announce) {
      window.dispatchEvent(new CustomEvent("intro:complete"));
      restoreRouteFocus(false);
    }
  }

  function returnHomeWithPreloader() {
    if (
      busyRef.current ||
      historyPendingRef.current ||
      introReplayActiveRef.current
    ) {
      return;
    }

    const wasSent = sendStageRef.current !== "idle";

    /* Stop any pending validation/send timers & hide follower immediately */

    clearValidationTimers();
    clearSendTimers();

    /* Update URL to / without triggering popstate curtain */

    const state = getHistoryState();
    delete state[HISTORY_KEY];
    window.history.replaceState(state, "", HOME_ROUTE);

    visibleRouteRef.current = false;
    applyRouteSeo("home");

    /* Ensure any other overlay (/about, /services, /experts) closes cleanly */
    window.dispatchEvent(
      new CustomEvent("ayush:route-exchange", {
        detail: { active: "home" },
      }),
    );

    /* Reset scroll behind the opaque contact overlay */

    window.scrollTo({ top: 0, behavior: "auto" });

    const html = document.documentElement;
    const loader = document.getElementById("preloader");
    const landingPage = document.querySelector<HTMLElement>(".landing-page");

    if (loader) {
      loader.hidden = true;
    }

    lockHomepage(false);
    lockContactPage(true);

    if (!landingPage || prefersRouteReducedMotion()) {
      hideContactOverlayAfterFade(wasSent);
      restoreRouteFocus(false);
      return;
    }

    introReplayActiveRef.current = true;

    /*
     * Mark html as loading first so useLandingScroll's MutationObserver
     * resets the navbar to full-width before initializeLandingMotion
     * measures the homepage geometry.
     */

    html.classList.add("is-loading", "is-kinetic-ready");

    /* Arm opacity transition while overlay is still fully opaque */

    setCurrentHomeExitStage("preparing");

    let frames = 0;

    const prepareFrame = () => {
      introReplayFrameRef.current = null;

      if (!introReplayActiveRef.current) {
        return;
      }

      frames += 1;

      if (frames < INTRO_PREP_PAINT_FRAMES) {
        introReplayFrameRef.current = requestAnimationFrame(prepareFrame);
        return;
      }

      try {
        const motion = initializeLandingMotion(landingPage, () => {
          finishIntroReplay(true);
        });

        introReplayMotionRef.current = motion;

        /* Begin smooth GPU opacity dissolve into the ocean-blue canvas */

        setCurrentHomeExitStage("fading");

        /* Start kinetic wordmark slightly into the dissolve */

        introReplayStartTimerRef.current = window.setTimeout(() => {
          introReplayStartTimerRef.current = null;

          if (!introReplayActiveRef.current || !introReplayMotionRef.current) {
            return;
          }

          introReplayMotionRef.current.play();
        }, INTRO_PLAY_DELAY_MS);

        /* Unmount/hide contact overlay once dissolve has completely finished */

        introReplayFadeTimerRef.current = window.setTimeout(() => {
          introReplayFadeTimerRef.current = null;

          if (!introReplayActiveRef.current) {
            return;
          }

          hideContactOverlayAfterFade(wasSent);
        }, INTRO_OVERLAY_FADE_MS);

        /* Emergency safety fallback matching preloader.js */

        introReplayFallbackRef.current = window.setTimeout(() => {
          finishIntroReplay(true);
        }, INTRO_REPLAY_FALLBACK_MS);
      } catch (error) {
        console.error("Homepage preloader replay failed:", error);
        introReplayActiveRef.current = false;
        clearIntroReplayTimers();
        html.classList.remove("is-loading", "is-kinetic-ready");
        hideContactOverlayAfterFade(wasSent);
        restoreRouteFocus(false);
      }
    };

    introReplayFrameRef.current = requestAnimationFrame(prepareFrame);
  }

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
     SEND ANIMATION CONTROLLER
  ======================================= */

  function setCurrentSendStage(next: SendStage) {
    sendStageRef.current = next;
    setSendStage(next);
  }

  function stopFollowAnimation() {
    if (followRafRef.current !== null) {
      cancelAnimationFrame(followRafRef.current);
      followRafRef.current = null;
    }
  }

  function hideSentFollower() {
    followVisibleRef.current = false;
    stopFollowAnimation();

    if (sentFollowRef.current) {
      sentFollowRef.current.dataset.visible = "false";
    }
  }

  function clearSendTimers() {
    if (sendFrameRef.current !== null) {
      cancelAnimationFrame(sendFrameRef.current);
      sendFrameRef.current = null;
    }

    if (sendTiltTimerRef.current !== null) {
      window.clearTimeout(sendTiltTimerRef.current);
      sendTiltTimerRef.current = null;
    }

    if (sendLaunchTimerRef.current !== null) {
      window.clearTimeout(sendLaunchTimerRef.current);
      sendLaunchTimerRef.current = null;
    }

    hideSentFollower();
  }

  function resetSendImmediately(clearForm = false) {
    clearSendTimers();
    setCurrentSendStage("idle");

    if (clearForm) {
      setMessage("");
      setAcceptedPrivacy(false);
      setWebsiteField("");
      setStatus("");
    }
  }

  function startSendAnimation() {
    resetValidationImmediately();
    clearSendTimers();
    setPrivacyOpen(false);
    setStatus("");

    if (prefersRouteReducedMotion()) {
      setCurrentSendStage("sent");
      sentHomeButtonRef.current?.focus({ preventScroll: true });
      return;
    }

    setCurrentSendStage("preparing");

    sendFrameRef.current = requestAnimationFrame(() => {
      sendFrameRef.current = null;
      setCurrentSendStage("tilting");

      sendTiltTimerRef.current = window.setTimeout(() => {
        sendTiltTimerRef.current = null;
        setCurrentSendStage("launching");

        sendLaunchTimerRef.current = window.setTimeout(() => {
          sendLaunchTimerRef.current = null;
          setCurrentSendStage("sent");
        }, SEND_LAUNCH_MS);
      }, SEND_TILT_HOLD_MS);
    });
  }

  function handleSentPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (
      sendStageRef.current !== "sent" ||
      homeExitStageRef.current !== "idle" ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const follower = sentFollowRef.current;

    if (!follower) {
      return;
    }

    const width = follower.offsetWidth || 168;
    const height = follower.offsetHeight || 20;
    const offsetX = 16;
    const offsetY = 14;
    const margin = 16;

    const rawX = event.clientX + offsetX;
    const rawY = event.clientY + offsetY;

    const clampedX = Math.max(
      margin,
      Math.min(rawX, window.innerWidth - width - margin),
    );
    const clampedY = Math.max(
      margin,
      Math.min(rawY, window.innerHeight - height - margin),
    );

    const pos = followPosRef.current;
    pos.targetX = clampedX;
    pos.targetY = clampedY;

    if (!followVisibleRef.current) {
      pos.x = clampedX;
      pos.y = clampedY;
      follower.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      follower.dataset.visible = "true";
      followVisibleRef.current = true;
      return;
    }

    if (followRafRef.current !== null) {
      return;
    }

    const step = () => {
      followRafRef.current = null;

      if (!followVisibleRef.current || !sentFollowRef.current) {
        return;
      }

      const current = followPosRef.current;
      current.x += (current.targetX - current.x) * 0.22;
      current.y += (current.targetY - current.y) * 0.22;

      const distance = Math.hypot(
        current.targetX - current.x,
        current.targetY - current.y,
      );

      if (distance < 0.25) {
        current.x = current.targetX;
        current.y = current.targetY;
      }

      sentFollowRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;

      if (distance >= 0.25) {
        followRafRef.current = requestAnimationFrame(step);
      }
    };

    followRafRef.current = requestAnimationFrame(step);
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

  function isOtherOverlayRoute() {
    const path = window.location.pathname.replace(/\/+$/, "");
    return path === "/about" || path === "/services" || path === "/experts";
  }

  function lockHomepage(locked: boolean) {
    const website = document.getElementById("website");
    const root = document.getElementById("root");

    if (locked) {
      if (root) {
        root.inert = true;
      }
      if (website) {
        website.inert = true;
      }
      return;
    }

    // Unlock #root always, and unlock #website whenever no other
    // full-page overlay (/about, /services, /experts) is active.
    if (root) {
      root.inert = false;
    }
    if (website && !isOtherOverlayRoute()) {
      website.inert = false;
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

    const wasSent = sendStageRef.current !== "idle";

    flushSync(() => {
      setIsOpen(contact);

      setPrivacyOpen(false);

      setCurrentHomeExitStage("idle");

      if (contact) {
        setStatus("");
      }

      resetValidationImmediately();
      resetSendImmediately(!contact && wasSent);
    });

    if (contact) {
      applyRouteSeo("contact");
      window.dispatchEvent(
        new CustomEvent("ayush:route-exchange", {
          detail: { active: "contact" },
        }),
      );
    } else if (!isOtherOverlayRoute()) {
      applyRouteSeo("home");
      window.dispatchEvent(
        new CustomEvent("ayush:route-exchange", {
          detail: { active: "home" },
        }),
      );
    }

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
    if (
      busyRef.current ||
      historyPendingRef.current ||
      introReplayActiveRef.current ||
      isContactRoute()
    ) {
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

     Triggered by the CONTACT → CLOSE
     kinetic button or Escape key.

     Existing upward editorial curtain
     animation remains unchanged.
  ======================================= */

  function closeContact() {
    if (
      busyRef.current ||
      historyPendingRef.current ||
      introReplayActiveRef.current
    ) {
      return;
    }

    if (!isContactRoute()) {
      syncRoute();

      return;
    }

    const state = getHistoryState();
    delete state[HISTORY_KEY];

    // Always return to Home ("/") with the Ocean Blue curtain transition,
    // even when /contact was opened from /about, /services, or /experts.
    window.history.pushState(state, "", HOME_ROUTE);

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

      if (introReplayActiveRef.current && event.key === "Escape") {
        event.preventDefault();
        finishIntroReplay(true);
        return;
      }

      if (!isContactRoute() || busyRef.current) {
        return;
      }

      if (sendStageRef.current === "sent") {
        if (event.key === "Escape") {
          event.preventDefault();
          returnHomeWithPreloader();
        }
        return;
      }

      if (sendStageRef.current !== "idle") {
        return;
      }

      if (event.key === "Escape") {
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

    const handlePopState = () => {
      historyPendingRef.current = false;

      syncRoute();
    };

    window.addEventListener(CONTACT_NAVIGATION_EVENT, handleExternalContact);

    window.addEventListener("pointerdown", handlePointerDown, true);

    window.addEventListener("keydown", handleKeyDown, true);

    window.addEventListener("popstate", handlePopState);

    /* Direct /contact URL support. */

    const initialContact = isContactRoute();

    visibleRouteRef.current = initialContact;

    lockHomepage(initialContact);

    lockContactPage(!initialContact);

    if (initialContact) {
      applyRouteSeo("contact");
    } else if (!isOtherOverlayRoute()) {
      applyRouteSeo("home");
    }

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

      clearSendTimers();

      finishIntroReplay(false);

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
      const website = document.getElementById("website");
      if (website && !isOtherOverlayRoute()) {
        website.inert = false;
      }

      originRef.current = null;
    };
  }, []);

  /* =======================================
     LETTER SUBMISSION

     Validates message, email and privacy.
     Delivers via Vercel /api/contact (Resend).
     Plays tilt → launch → thank-you stage
     only after the server confirms delivery.
  ======================================= */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      sendStageRef.current !== "idle" ||
      introReplayActiveRef.current ||
      submittingRef.current
    ) {
      return;
    }

    const enquiry = message.trim();
    const missingMessage = enquiry.length === 0;
    const missingEmail = !missingMessage && !hasValidEmail(enquiry);
    const missingPrivacy = !acceptedPrivacy;

    if (missingMessage || missingEmail || missingPrivacy) {
      triggerValidationFeedback(missingMessage, missingEmail, missingPrivacy);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setStatus("Sending your message…");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: enquiry,
          acceptedPrivacy,
          website: websiteField,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setStatus(
          payload.error ||
            `Could not send right now. Please email ${CONTACT_EMAIL} directly.`,
        );
        return;
      }

      setStatus("");
      startSendAnimation();
    } catch {
      setStatus(
        `Network error — please try again or email ${CONTACT_EMAIL} directly.`,
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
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
            data-send-stage={sendStage}
            data-home-exit={homeExitStage}
            hidden={!isOpen}
            onClick={() => {
              if (
                sendStageRef.current === "idle" &&
                homeExitStageRef.current === "idle" &&
                validationStageRef.current === "open"
              ) {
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

                      HOME dissolves into the homepage
                      kinetic preloader animation.
                      ● CONTACT → × CLOSE keeps the
                      existing close curtain transition.
                  ======================= */}

                  <header className="ctc-editorial-nav">
                    <button
                      type="button"
                      className="ctc-home-link"
                      onClick={returnHomeWithPreloader}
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
                      {/* Honeypot anti-spam field (hidden from real users) */}
                      <input
                        type="text"
                        name="website"
                        value={websiteField}
                        onChange={(event) => setWebsiteField(event.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        style={{
                          position: "absolute",
                          left: "-9999px",
                          width: "1px",
                          height: "1px",
                          opacity: 0,
                          pointerEvents: "none",
                        }}
                      />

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
                          Your enquiry is sent securely to Ayush Pharma &amp;
                          Engineering solely to respond to your request. Please
                          avoid including confidential or sensitive information.
                        </div>
                      </div>

                      {/* SEND EMAIL */}

                      <button
                        type="submit"
                        className="ctc-letter-submit"
                        disabled={isSubmitting}
                      >
                        <span>{isSubmitting ? "SENDING…" : "SEND EMAIL"}</span>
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

            {/* ===========================
                THANK-YOU SENT STAGE
            =========================== */}

            <div
              className="ctc-sent-screen"
              role="status"
              aria-live="polite"
              aria-hidden={sendStage !== "launching" && sendStage !== "sent"}
              onPointerMove={handleSentPointerMove}
              onPointerLeave={hideSentFollower}
              onClick={() => {
                if (
                  sendStageRef.current === "sent" &&
                  homeExitStageRef.current === "idle"
                ) {
                  returnHomeWithPreloader();
                }
              }}
            >
              <div className="ctc-sent-content">
                <p className="ctc-sent-greeting">Thank you.</p>

                <p className="ctc-sent-message">
                  We appreciate you reaching out to us! We will read your
                  enquiry and get back to you as soon as possible.
                </p>

                <p className="ctc-sent-signoff">
                  Ayush Pharma &amp; Engineering
                </p>

                <button
                  ref={sentHomeButtonRef}
                  type="button"
                  className="ctc-sent-home-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    returnHomeWithPreloader();
                  }}
                >
                  <span className="ctc-sent-follow-dot" aria-hidden="true" />
                  <span>GO TO HOMEPAGE</span>
                </button>
              </div>

              <div
                ref={sentFollowRef}
                className="ctc-sent-follow"
                data-visible="false"
                aria-hidden="true"
              >
                <span className="ctc-sent-follow-dot" />
                <span>GO TO HOMEPAGE</span>
              </div>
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
