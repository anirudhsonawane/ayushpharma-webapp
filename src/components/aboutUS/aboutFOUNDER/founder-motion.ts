import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   FOUNDER MOTION SYSTEM

   01. Dramatic Portrait Aperture Reveal
   02. Shared Portrait Split

   Controlled exclusively by the
   centralized GSAP scroll engine.

   No independent ScrollTrigger.
   No additional scroll listeners.
========================================= */

export const FOUNDER_MOTION = {
  /* =======================================
     SHARED PORTRAIT TRANSITION
  ======================================= */

  forwardDuration: 2.6,
  reverseDuration: 2.6,

  ease: "power3.inOut",

  /* =======================================
     WHY US -> FOUNDER INTRODUCTION

     DRAMATIC PORTRAIT APERTURE
  ======================================= */

  entrance: {
    forwardDuration: 1.8,
    reverseDuration: 1.5,

    ease: "power3.inOut",

    /* CANVAS OPENING */

    apertureEnd: 0.88,

    /* OVERSIZED TYPOGRAPHY */

    textStart: 0.16,
    textEnd: 0.87,

    titleTravel: 32,

    /* GRADIENT STATEMENT BANDS */

    detailsStart: 0.38,

    bandTravel: 18,
    bandVerticalTravel: 14,

    /* PORTRAIT EMERGENCE */

    portraitEnd: 1,

    portraitScale: 1.16,

    portraitTravel: 5,

    /* PREVIOUS SECTION */

    aboutScale: 1,
    aboutOpacity: 1,

    /* FOUNDER IDENTITY */

    detailStart: 0.62,
    detailTravel: 16,

    /* RESPONSIVE MOTION */

    mobilePortraitScale: 1.06,

    mobilePortraitTravel: 3,

    mobileTitleTravel: 16,

    mobileBandTravel: 10,

    mobileBandVerticalTravel: 8,
  },

  /* =======================================
     SHARED PORTRAIT MOVEMENT

     FOUNDER -> FOUNDER PROFILE

     Existing choreography preserved.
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
   SHARED MOTION UTILITIES
========================================= */

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

/* =========================================
   NORMALIZED PHASE INTERPOLATION

   Used for individual content layers.

   The primary aperture follows the
   master scroll progress directly.
========================================= */

function phase(value: number, start: number, end: number) {
  const progress = clamp((value - start) / Math.max(0.00001, end - start));

  return progress * progress * (3 - 2 * progress);
}

/* =========================================
   TEMPORARY INLINE STYLE MANAGEMENT

   Prevent interference with:

   - Shared Portrait animation
   - Reverse Depth Exchange
   - Existing CSS transforms
   - React component cleanup
========================================= */

type SavedStyle = {
  value: string;

  priority: string;
};

function createStyleScope() {
  const originals = new Map<HTMLElement, Map<string, SavedStyle>>();

  /* =======================================
     SAVE AND APPLY TEMPORARY PROPERTY
  ======================================= */

  function set(element: HTMLElement | null, property: string, value: string) {
    if (!element) {
      return;
    }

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
     RESTORE ORIGINAL STYLES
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
   WHY US -> MEET THE FOUNDER

   DRAMATIC PORTRAIT APERTURE REVEAL

   PHASE 01:
   Central portrait emergence.

   PHASE 02:
   Full-width blue canvas expansion.

   PHASE 03:
   Oversized typography travels
   outwards from the centre.

   PHASE 04:
   Gradient bands settle into position.

   PHASE 05:
   Founder identity reveals.

   All phases follow the same
   master GSAP scroll progress.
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

  const mobilePreference = window.matchMedia("(max-width: 600px)");

  let destroyed = false;

  /* =======================================
     RESTORE COMPLETE FOUNDER DESIGN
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
       EXACT TRANSITION ENDPOINTS

       Clear temporary styles before
       the next animation begins.

       Required for reverse navigation
       and Shared Portrait synchronization.
    ===================================== */

    if (destroyed || p <= 0 || p >= 1) {
      restore();

      return p <= 0 ? "inset(0% 50% 0% 50%)" : "none";
    }

    const mobile = mobilePreference.matches;

    /* =====================================
       01 — CINEMATIC APERTURE

       Opens simultaneously towards
       the left and right viewport edges.

       GSAP master easing is already
       applied by scroll-controller.ts.

       Do not compound the easing.
    ===================================== */

    const opening = clamp(p / config.apertureEnd);

    const side = (1 - opening) * 50;

    /* =====================================
       02 — DRAMATIC PORTRAIT EMERGENCE

       Desktop:
       1.16 scale -> 1.00 scale

       Mobile:
       1.06 scale -> 1.00 scale

       The portrait rises gently
       into its original position.
    ===================================== */

    const initialScale = mobile
      ? config.mobilePortraitScale
      : config.portraitScale;

    const portraitTravel = mobile
      ? config.mobilePortraitTravel
      : config.portraitTravel;

    const portraitProgress = phase(p, 0, config.portraitEnd);

    const portraitScale = 1 + (initialScale - 1) * (1 - portraitProgress);

    const portraitOffset = portraitTravel * (1 - portraitProgress);

    scope.set(
      portrait,

      "transform-origin",

      "center bottom",
    );

    scope.set(
      portrait,

      "transform",

      `translate3d(
        0,
        ${portraitOffset.toFixed(5)}%,
        0
      ) scale(${portraitScale.toFixed(5)})`,
    );

    scope.set(
      portrait,

      "will-change",

      "transform",
    );

    /* =====================================
       03 — TYPOGRAPHIC EXPANSION

       MEET      <- PORTRAIT -> THE FOUNDER

       Both titles originate closer
       to the centre and move outward.

       This creates the dramatic
       cinematic expansion effect.
    ===================================== */

    const textProgress = phase(p, config.textStart, config.textEnd);

    const titleTravel = mobile ? config.mobileTitleTravel : config.titleTravel;

    const titleOffset = (1 - textProgress) * titleTravel;

    /* LEFT TITLE — MEET */

    scope.set(
      leftTitle,

      "opacity",

      String(textProgress),
    );

    scope.set(
      leftTitle,

      "transform",

      `translate3d(
        ${titleOffset.toFixed(5)}%,
        0,
        0
      )`,
    );

    scope.set(
      leftTitle,

      "will-change",

      "transform, opacity",
    );

    /* RIGHT TITLE — THE FOUNDER */

    scope.set(
      rightTitle,

      "opacity",

      String(textProgress),
    );

    scope.set(
      rightTitle,

      "transform",

      `translate3d(
        ${(-titleOffset).toFixed(5)}%,
        0,
        0
      )`,
    );

    scope.set(
      rightTitle,

      "will-change",

      "transform, opacity",
    );

    /* =====================================
       04 — GRADIENT STATEMENT PANELS

       The left and right statement
       bands emerge from behind
       the founder portrait.

       A short stagger separates
       both content reveals.
    ===================================== */

    const leftBandProgress = phase(
      p,

      config.detailsStart,

      0.94,
    );

    const rightBandProgress = phase(
      p,

      config.detailsStart + 0.06,

      0.97,
    );

    const bandTravel = mobile ? config.mobileBandTravel : config.bandTravel;

    const bandVerticalTravel = mobile
      ? config.mobileBandVerticalTravel
      : config.bandVerticalTravel;

    const leftBandOffset = (1 - leftBandProgress) * bandTravel;

    const rightBandOffset = (1 - rightBandProgress) * bandTravel;

    const leftBandY = (1 - leftBandProgress) * bandVerticalTravel;

    const rightBandY = (1 - rightBandProgress) * bandVerticalTravel;

    /* LEFT GRADIENT STATEMENT */

    scope.set(
      leftBand,

      "opacity",

      String(leftBandProgress),
    );

    scope.set(
      leftBand,

      "transform",

      `translate3d(
        ${leftBandOffset.toFixed(5)}%,
        ${leftBandY.toFixed(5)}px,
        0
      )`,
    );

    scope.set(
      leftBand,

      "will-change",

      "transform, opacity",
    );

    /* RIGHT GRADIENT STATEMENT */

    scope.set(
      rightBand,

      "opacity",

      String(rightBandProgress),
    );

    scope.set(
      rightBand,

      "transform",

      `translate3d(
        ${(-rightBandOffset).toFixed(5)}%,
        ${rightBandY.toFixed(5)}px,
        0
      )`,
    );

    scope.set(
      rightBand,

      "will-change",

      "transform, opacity",
    );

    /* =====================================
       05 — FOUNDER IDENTITY

       ANAND UTTAM SONAWANE
       FOUNDER

       Appears during the final
       editorial settlement.
    ===================================== */

    details.forEach((element, index) => {
      const start = Math.min(
        0.85,

        config.detailStart + index * 0.035,
      );

      const progress = phase(
        p,

        start,

        1,
      );

      const travel = mobile ? config.detailTravel * 0.5 : config.detailTravel;

      const offset = (1 - progress) * travel;

      scope.set(
        element,

        "opacity",

        String(progress),
      );

      scope.set(
        element,

        "translate",

        `0 ${offset.toFixed(5)}px`,
      );

      scope.set(
        element,

        "will-change",

        "translate, opacity",
      );
    });

    /* =====================================
       06 — RETURN MASTER APERTURE MASK

       Applied to the Founder stage
       by scroll-controller.ts.

       The outgoing Why Us section
       remains visible outside the mask.

       No empty background.
       No competing timeline.
    ===================================== */

    if (opening >= 1) {
      return "none";
    }

    return (
      `inset(0% ` + `${side.toFixed(5)}% ` + `0% ` + `${side.toFixed(5)}%)`
    );
  }

  /* =======================================
     COMPLETE ENTRANCE CLEANUP
  ======================================= */

  function destroy() {
    if (destroyed) {
      return;
    }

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

   SHARED PORTRAIT SPLIT

   Existing choreography preserved.

   The white canvas split remains
   controlled by quiet-luxury-motion.ts.

   Reverse scrolling remains controlled
   by reverse-depth-motion.ts.
========================================= */

export function initializeFounderMotion(section: HTMLElement) {
  const coverElement = section.querySelector<HTMLElement>(".founder-cover");

  const profileElement = section.querySelector<HTMLElement>(".founder-profile");

  /* =======================================
     REQUIRED ELEMENT VALIDATION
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

  /* =======================================
     ORIGINAL ACCESSIBILITY STATE
  ======================================= */

  const initialCoverAria = cover.getAttribute("aria-hidden");

  const initialProfileAria = profile.getAttribute("aria-hidden");

  /* =======================================
     INITIAL GSAP VARIABLES
  ======================================= */

  gsap.set(
    section,

    INITIAL_STATE,
  );

  /* =======================================
     SHARED PORTRAIT TIMELINE

     Paused intentionally.

     Progress is supplied by
     the master scroll controller.
  ======================================= */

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

     Centre -> Existing profile position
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
     03 — WHITE PROFILE CANVAS SPLIT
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
     04 — PORTRAIT BACKDROP REVEAL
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
     06 — FOUNDER PROFILE TITLE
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
     08 — FOUNDER DESCRIPTION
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

  /* =======================================
     MASTER PROGRESS RENDERER
  ======================================= */

  function render(value: number) {
    if (destroyed) {
      return;
    }

    const progress = clamp(value);

    if (progress === previousProgress) {
      return;
    }

    previousProgress = progress;

    timeline.progress(progress).pause();

    /* =====================================
       FOUNDER VIEW STATE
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
       ACCESSIBILITY STATE
    ===================================== */

    const coverHidden = progress >= 0.5;

    const profileHidden = progress < 0.5;

    if (cover.getAttribute("aria-hidden") !== String(coverHidden)) {
      cover.setAttribute(
        "aria-hidden",

        String(coverHidden),
      );
    }

    if (profile.getAttribute("aria-hidden") !== String(profileHidden)) {
      profile.setAttribute(
        "aria-hidden",

        String(profileHidden),
      );
    }
  }

  /* =======================================
     INITIAL COVER VIEW
  ======================================= */

  render(0);

  /* =======================================
     COMPLETE SHARED PORTRAIT CLEANUP
  ======================================= */

  function destroy() {
    if (destroyed) {
      return;
    }

    destroyed = true;

    timeline.kill();

    /* REMOVE GSAP VARIABLES */

    Object.keys(INITIAL_STATE).forEach((property) => {
      section.style.removeProperty(property);
    });

    /* RESET VIEW STATE */

    section.removeAttribute("data-founder-view");

    /* RESTORE COVER ACCESSIBILITY */

    if (initialCoverAria === null) {
      cover.removeAttribute("aria-hidden");
    } else {
      cover.setAttribute(
        "aria-hidden",

        initialCoverAria,
      );
    }

    /* RESTORE PROFILE ACCESSIBILITY */

    if (initialProfileAria === null) {
      profile.removeAttribute("aria-hidden");
    } else {
      profile.setAttribute(
        "aria-hidden",

        initialProfileAria,
      );
    }
  }

  return {
    render,

    destroy,
  };
}
