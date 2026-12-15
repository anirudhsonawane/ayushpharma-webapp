import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   FOUNDER MOTION SYSTEM

   01. Cinematic Centre-Out Entrance
   02. Shared Portrait Split

   All animations are controlled by the
   existing centralized scroll engine.

   No independent ScrollTrigger.
   No additional wheel listeners.
========================================= */

export const FOUNDER_MOTION = {
  /* SHARED PORTRAIT TRANSITION */

  forwardDuration: 2.6,
  reverseDuration: 2.6,

  ease: "power3.inOut",

  /* =======================================
     WHY US -> FOUNDER INTRODUCTION

     Smooth Centre-Out Split
  ======================================= */

  entrance: {
    forwardDuration: 1.4,
    reverseDuration: 1.5,

    ease: "power2.inOut",

    apertureEnd: 1,

    textStart: 0.12,
    textEnd: 0.82,

    detailsStart: 0.32,

    portraitEnd: 1,

    portraitScale: 1.045,

    aboutScale: 1,
    aboutOpacity: 1,

    titleTravel: 10,
    bandTravel: 7,
    detailTravel: 12,

    mobilePortraitScale: 1.025,
    mobileTitleTravel: 6,
  },

  /* =======================================
     SHARED PORTRAIT MOVEMENT

     Existing values retained.
  ======================================= */

  portrait: {
    start: 0.02,
    duration: 0.86,
    ease: "sine.inOut",
  },

  typography: {
    start: 0,
    duration: 0.42,
    ease: "power2.inOut",
  },

  canvas: {
    start: 0.12,
    duration: 0.62,
    ease: "sine.inOut",
  },

  panel: {
    start: 0.44,
    duration: 0.41,
    ease: "power2.out",
  },

  content: {
    ease: "power2.out",
  },
};

/* =========================================
   SHARED PORTRAIT INITIAL STATE
========================================= */

const INITIAL_STATE = {
  "--founder-travel": 0,
  "--founder-out": 0,
  "--founder-wipe": 0,
  "--founder-panel": 0,
  "--founder-role": 0,
  "--founder-title": 0,
  "--founder-message": 0,
  "--founder-body": 0,
  "--founder-detail": 0,
};

/* =========================================
   SHARED UTILITIES
========================================= */

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function phase(value: number, start: number, end: number) {
  const progress = clamp((value - start) / Math.max(0.00001, end - start));

  return progress * progress * (3 - 2 * progress);
}

/* =========================================
   TEMPORARY INLINE STYLE MANAGEMENT
========================================= */

type SavedStyle = {
  value: string;
  priority: string;
};

function createStyleScope() {
  const originals = new Map<HTMLElement, Map<string, SavedStyle>>();

  function set(element: HTMLElement | null, property: string, value: string) {
    if (!element) return;

    let properties = originals.get(element);

    if (!properties) {
      properties = new Map();

      originals.set(element, properties);
    }

    if (!properties.has(property)) {
      properties.set(property, {
        value: element.style.getPropertyValue(property),

        priority: element.style.getPropertyPriority(property),
      });
    }

    element.style.setProperty(property, value);
  }

  /* =======================================
     RESTORE ORIGINAL INLINE STYLES
  ======================================= */

  function restore() {
    originals.forEach((properties, element) => {
      properties.forEach(({ value, priority }, property) => {
        if (value) {
          element.style.setProperty(property, value, priority);
        } else {
          element.style.removeProperty(property);
        }
      });
    });

    originals.clear();
  }

  return {
    set,
    restore,
  };
}

/* =========================================
   WHY US -> FOUNDER INTRODUCTION

   CINEMATIC CENTRE-OUT SPLIT

   IMPORTANT:

   The scroll engine already applies
   GSAP power2.inOut easing.

   The aperture must therefore follow
   the supplied progress directly.

   Applying another easing function
   to the complete aperture produces
   excessive acceleration and delay.
========================================= */

export function initializeFounderEntrance(
  section: HTMLElement,

  _aboutStage: HTMLElement,
) {
  const config = FOUNDER_MOTION.entrance;

  const scope = createStyleScope();

  /* =======================================
     EXISTING FOUNDER ELEMENTS
  ======================================= */

  const portrait = section.querySelector<HTMLElement>(
    ".founder-portrait-image",
  );

  const leftTitle = section.querySelector<HTMLElement>(".founder-cover-about");

  const rightTitle = section.querySelector<HTMLElement>(".founder-cover-title");

  const leftBand = section.querySelector<HTMLElement>(
    ".founder-cover-band-left",
  );

  const rightBand = section.querySelector<HTMLElement>(
    ".founder-cover-band-right",
  );

  const details = Array.from(
    section.querySelectorAll<HTMLElement>(
      [
        ".founder-cover-header",
        ".founder-cover-index",
        ".founder-cover-circles-right",
      ].join(", "),
    ),
  );

  let destroyed = false;

  /* =======================================
     RESPONSIVE PORTRAIT SCALE
  ======================================= */

  function isMobile() {
    return window.matchMedia("(max-width: 600px)").matches;
  }

  /* =======================================
     RESTORE THE COMPLETE FOUNDER DESIGN
  ======================================= */

  function restore() {
    scope.restore();
  }

  /* =======================================
     MASTER ENTRANCE RENDERER

     0 = Why Us

     1 = Meet the Founder
  ======================================= */

  function render(value: number): string {
    const p = clamp(value);

    /* =====================================
       EXACT ENDPOINTS

       Remove all temporary styles before
       the shared portrait animation begins.
    ===================================== */

    if (destroyed || p <= 0 || p >= 1) {
      restore();

      return p <= 0 ? "inset(0% 50% 0% 50%)" : "none";
    }

    const mobile = isMobile();

    /* =====================================
       01 — CENTRE-OUT APERTURE

       Progress is already eased by GSAP.

       No secondary quintic easing.
       No abrupt acceleration.
       No delayed opening.
    ===================================== */

    const opening = clamp(p / config.apertureEnd);

    const side = (1 - opening) * 50;

    /* =====================================
       02 — PORTRAIT SETTLEMENT

       Keep the portrait in its existing
       position and use a restrained zoom.

       Avoid excessive scaling that clips
       the founder's head or shoulders.
    ===================================== */

    const initialScale = mobile
      ? config.mobilePortraitScale
      : config.portraitScale;

    const portraitProgress = clamp(p / config.portraitEnd);

    const portraitScale = 1 + (initialScale - 1) * (1 - portraitProgress);

    scope.set(portrait, "transform-origin", "center bottom");

    scope.set(portrait, "transform", `scale(${portraitScale.toFixed(5)})`);

    scope.set(portrait, "will-change", "transform");

    /* =====================================
       03 — LEFT AND RIGHT TYPOGRAPHY

       MEET / THE FOUNDER

       Reveal the text while the aperture
       opens, instead of waiting until
       the entire canvas becomes visible.
    ===================================== */

    const textProgress = phase(p, config.textStart, config.textEnd);

    const titleTravel = mobile ? config.mobileTitleTravel : config.titleTravel;

    const titleOffset = (1 - textProgress) * titleTravel;

    scope.set(leftTitle, "opacity", String(textProgress));

    scope.set(rightTitle, "opacity", String(textProgress));

    scope.set(leftTitle, "transform", `translate3d(${-titleOffset}%, 0, 0)`);

    scope.set(rightTitle, "transform", `translate3d(${titleOffset}%, 0, 0)`);

    scope.set(leftTitle, "will-change", "transform, opacity");

    scope.set(rightTitle, "will-change", "transform, opacity");

    /* =====================================
       04 — GRADIENT STATEMENT BANDS

       Separate progress windows provide
       a small editorial stagger.
    ===================================== */

    const leftBandProgress = phase(p, config.detailsStart, 0.88);

    const rightBandProgress = phase(p, config.detailsStart + 0.06, 0.94);

    const leftBandOffset = (1 - leftBandProgress) * config.bandTravel;

    const rightBandOffset = (1 - rightBandProgress) * config.bandTravel;

    scope.set(leftBand, "opacity", String(leftBandProgress));

    scope.set(rightBand, "opacity", String(rightBandProgress));

    scope.set(leftBand, "transform", `translate3d(${-leftBandOffset}%, 0, 0)`);

    scope.set(rightBand, "transform", `translate3d(${rightBandOffset}%, 0, 0)`);

    scope.set(leftBand, "will-change", "transform, opacity");

    scope.set(rightBand, "will-change", "transform, opacity");

    /* =====================================
       05 — FOUNDER NAME AND DESIGNATION

       Final subtle content settlement.
    ===================================== */

    details.forEach((element, index) => {
      const start = 0.36 + index * 0.035;

      const progress = phase(p, start, 1);

      const offset = (1 - progress) * config.detailTravel;

      scope.set(element, "opacity", String(progress));

      scope.set(element, "translate", `0 ${offset.toFixed(4)}px`);

      scope.set(element, "will-change", "translate, opacity");
    });

    /* =====================================
       06 — RETURN APERTURE MASK

       Applied by scroll-controller.ts
       to the actual founder canvas.

       Why Us remains fully visible
       behind the opening split.
    ===================================== */

    return (
      `inset(0% ` + `${side.toFixed(5)}% ` + `0% ` + `${side.toFixed(5)}%)`
    );
  }

  /* =======================================
     ENTRANCE CLEANUP
  ======================================= */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    restore();
  }

  return {
    render,
    destroy,
  };
}

/* =========================================
   FOUNDER INTRODUCTION -> FOUNDER PROFILE

   SHARED PORTRAIT TRANSITION

   Existing choreography and animation
   timings are retained.

   The centre-out white canvas mask is
   handled by quiet-luxury-motion.ts.
========================================= */

export function initializeFounderMotion(section: HTMLElement) {
  const coverElement = section.querySelector<HTMLElement>(".founder-cover");

  const profileElement = section.querySelector<HTMLElement>(".founder-profile");

  /* =======================================
     VALIDATE REQUIRED ELEMENTS
  ======================================= */

  if (!coverElement || !profileElement) {
    console.warn("AYUSH: Founder animation elements are missing.");

    return {
      render: (_progress: number) => {},

      destroy: () => {},
    };
  }

  const cover: HTMLElement = coverElement;

  const profile: HTMLElement = profileElement;

  const initialCoverAria = cover.getAttribute("aria-hidden");

  const initialProfileAria = profile.getAttribute("aria-hidden");

  /* =======================================
     ORIGINAL CSS VARIABLE STATE
  ======================================= */

  gsap.set(section, INITIAL_STATE);

  const timeline = gsap.timeline({
    paused: true,

    defaults: {
      ease: "none",
    },
  });

  /* =======================================
     01 — COVER TYPOGRAPHY RETRACTION
  ======================================= */

  timeline.to(
    section,
    {
      "--founder-out": 1,

      duration: FOUNDER_MOTION.typography.duration,

      ease: FOUNDER_MOTION.typography.ease,
    },

    FOUNDER_MOTION.typography.start,
  );

  /* =======================================
     02 — SHARED PORTRAIT MOVEMENT

     Portrait moves from the centre
     to its existing profile position.
  ======================================= */

  timeline.to(
    section,
    {
      "--founder-travel": 1,

      duration: FOUNDER_MOTION.portrait.duration,

      ease: FOUNDER_MOTION.portrait.ease,
    },

    FOUNDER_MOTION.portrait.start,
  );

  /* =======================================
     03 — WHITE CANVAS SPLIT REVEAL
  ======================================= */

  timeline.to(
    section,
    {
      "--founder-wipe": 1,

      duration: FOUNDER_MOTION.canvas.duration,

      ease: FOUNDER_MOTION.canvas.ease,
    },

    FOUNDER_MOTION.canvas.start,
  );

  /* =======================================
     04 — PORTRAIT BACKDROP
  ======================================= */

  timeline.to(
    section,
    {
      "--founder-panel": 1,

      duration: FOUNDER_MOTION.panel.duration,

      ease: FOUNDER_MOTION.panel.ease,
    },

    FOUNDER_MOTION.panel.start,
  );

  /* =======================================
     05 — FOUNDER DESIGNATION
  ======================================= */

  timeline.to(
    section,
    {
      "--founder-role": 1,

      duration: 0.28,

      ease: FOUNDER_MOTION.content.ease,
    },

    0.38,
  );

  /* =======================================
     06 — FOUNDER TITLE
  ======================================= */

  timeline.to(
    section,
    {
      "--founder-title": 1,

      duration: 0.34,

      ease: FOUNDER_MOTION.content.ease,
    },

    0.42,
  );

  /* =======================================
     07 — FOUNDER STATEMENT
  ======================================= */

  timeline.to(
    section,
    {
      "--founder-message": 1,

      duration: 0.35,

      ease: FOUNDER_MOTION.content.ease,
    },

    0.5,
  );

  /* =======================================
     08 — DESCRIPTION REVEAL
  ======================================= */

  timeline.to(
    section,
    {
      "--founder-body": 1,

      duration: 0.35,

      ease: FOUNDER_MOTION.content.ease,
    },

    0.56,
  );

  /* =======================================
     09 — DIVIDER AND FINAL DETAILS
  ======================================= */

  timeline.to(
    section,
    {
      "--founder-detail": 1,

      duration: 0.25,

      ease: FOUNDER_MOTION.content.ease,
    },

    0.75,
  );

  /* =======================================
     SHARED PORTRAIT SYNCHRONIZATION
  ======================================= */

  let previousView = "";

  let previousProgress = -1;

  let destroyed = false;

  function render(value: number) {
    if (destroyed) return;

    const progress = clamp(value);

    if (progress === previousProgress) {
      return;
    }

    previousProgress = progress;

    timeline.progress(progress).pause();

    /* =====================================
       CURRENT FOUNDER VIEW
    ===================================== */

    const view =
      progress <= 0.00001
        ? "cover"
        : progress >= 0.99999
          ? "profile"
          : "transition";

    if (view !== previousView) {
      section.dataset.founderView = view;

      previousView = view;
    }

    /* =====================================
       ACCESSIBILITY SYNCHRONIZATION
    ===================================== */

    const coverHidden = progress >= 0.5;

    const profileHidden = progress < 0.5;

    if (cover.getAttribute("aria-hidden") !== String(coverHidden)) {
      cover.setAttribute("aria-hidden", String(coverHidden));
    }

    if (profile.getAttribute("aria-hidden") !== String(profileHidden)) {
      profile.setAttribute("aria-hidden", String(profileHidden));
    }
  }

  /* INITIAL FOUNDER COVER STATE */

  render(0);

  /* =======================================
     SHARED PORTRAIT CLEANUP
  ======================================= */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    timeline.kill();

    Object.keys(INITIAL_STATE).forEach((property) => {
      section.style.removeProperty(property);
    });

    section.removeAttribute("data-founder-view");

    /* RESTORE COVER ACCESSIBILITY */

    if (initialCoverAria === null) {
      cover.removeAttribute("aria-hidden");
    } else {
      cover.setAttribute("aria-hidden", initialCoverAria);
    }

    /* RESTORE PROFILE ACCESSIBILITY */

    if (initialProfileAria === null) {
      profile.removeAttribute("aria-hidden");
    } else {
      profile.setAttribute("aria-hidden", initialProfileAria);
    }
  }

  return {
    render,
    destroy,
  };
}
