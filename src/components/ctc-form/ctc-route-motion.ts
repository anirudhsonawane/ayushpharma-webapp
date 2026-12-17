import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   SHARED CTA EXPANSION
   BIDIRECTIONAL ARCHITECTURAL REVEAL

   HOME -> CONTACT: DOWNWARD REVEAL
   CONTACT -> HOME: UPWARD REVEAL
========================================= */

export const CONTACT_ROUTE_MOTION = {
  duration: 1.55,

  coverDuration: 0.7,

  exchangePosition: 0.78,

  exitPosition: 0.85,

  exitDuration: 0.7,

  letterStagger: 0.025,

  ease: "power4.inOut",

  letterEase: "power3.out",

  revealEase: "power3.inOut",

  reverse: {
    coverDuration: 0.32,

    exchangePosition: 0.7,

    exitPosition: 0.85,

    exitDuration: 0.7,

    ease: "power3.inOut",
  },
} as const;

export type ContactDestination = "home" | "contact";

interface RouteTransitionOptions {
  destination: ContactDestination;

  getOrigin?: () => HTMLElement | null;

  onExchange: () => void;

  onComplete: () => void;
}

/* =========================================
   FULL VIEWPORT GEOMETRY
========================================= */

const FULL_CANVAS = "inset(0px 0px 0px 0px round 0px)";

/* =========================================
   ACTUAL CTA GEOMETRY

   Used only during the opening transition.
========================================= */

function getCapsuleClip(
  curtain: HTMLElement,
  origin: HTMLElement | null,
): string {
  const viewport = curtain.getBoundingClientRect();

  const width = Math.max(1, viewport.width || window.innerWidth);

  const height = Math.max(1, viewport.height || window.innerHeight);

  let left = 0;

  let top = 0;

  let capsuleWidth = 0;

  let capsuleHeight = 0;

  if (
    origin?.isConnected &&
    origin.getClientRects().length > 0 &&
    getComputedStyle(origin).visibility !== "hidden"
  ) {
    const rect = origin.getBoundingClientRect();

    const x1 = Math.max(0, rect.left - viewport.left);

    const y1 = Math.max(0, rect.top - viewport.top);

    const x2 = Math.min(width, rect.right - viewport.left);

    const y2 = Math.min(height, rect.bottom - viewport.top);

    if (x2 - x1 >= 8 && y2 - y1 >= 8) {
      left = x1;

      top = y1;

      capsuleWidth = x2 - x1;

      capsuleHeight = y2 - y1;
    }
  }

  /* Fallback for unavailable or offscreen CTA. */

  if (!capsuleWidth || !capsuleHeight) {
    capsuleWidth = Math.min(width * 0.52, 240);

    capsuleHeight = Math.min(height * 0.12, 54);

    left = (width - capsuleWidth) / 2;

    top = (height - capsuleHeight) / 2;
  }

  const right = Math.max(0, width - left - capsuleWidth);

  const bottom = Math.max(0, height - top - capsuleHeight);

  const radius = Math.min(capsuleWidth, capsuleHeight) / 2;

  return (
    `inset(${top}px ${right}px ` + `${bottom}px ${left}px round ${radius}px)`
  );
}

/* =========================================
   REDUCED MOTION
========================================= */

export function prefersRouteReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* =========================================
   MASTER ROUTE TRANSITION
========================================= */

export function playContactRouteTransition(
  curtain: HTMLElement,
  options: RouteTransitionOptions,
) {
  const { destination, getOrigin, onExchange, onComplete } = options;

  const config = CONTACT_ROUTE_MOTION;

  const returningHome = destination === "home";

  curtain.dataset.destination = destination;

  curtain.dataset.active = "true";

  /* =======================================
     DESTINATION TYPOGRAPHY
  ======================================= */

  const word = curtain.querySelector<HTMLElement>(
    `[data-ctc-word="${destination}"]`,
  );

  const letters = word
    ? Array.from(word.querySelectorAll<HTMLElement>(".ctc-transition-letter"))
    : [];

  /* =======================================
     RESET TRANSITION CANVAS

     Forward starts as a visible capsule.
     Reverse retains the existing cover.
  ======================================= */

  gsap.set(curtain, {
    x: 0,

    y: 0,

    xPercent: 0,

    yPercent: 0,

    scale: 1,

    opacity: returningHome ? 0 : 1,

    visibility: "visible",

    clipPath: FULL_CANVAS,

    force3D: true,
  });

  /* =======================================
     RESET TYPOGRAPHY
  ======================================= */

  if (word) {
    gsap.set(word, {
      opacity: 0,

      yPercent: 18,

      scale: 0.97,

      transformOrigin: "center center",

      force3D: true,
    });
  }

  if (letters.length) {
    gsap.set(letters, {
      yPercent: 30,

      opacity: 0,

      force3D: true,
    });
  }

  /* =======================================
     SHARED CTA INITIAL GEOMETRY

     Only the forward transition uses
     the original CTA position.
  ======================================= */

  if (!returningHome) {
    gsap.set(curtain, {
      clipPath: getCapsuleClip(curtain, getOrigin?.() ?? null),
    });
  }

  /* =======================================
     MASTER GSAP TIMELINE
  ======================================= */

  const timeline = gsap.timeline({
    paused: true,

    defaults: {
      ease: config.ease,
    },

    onComplete: () => {
      resetContactRouteTransition(curtain);

      onComplete();
    },
  });

  /* =======================================
     FORWARD TRANSITION

     HOME -> CONTACT

     PHASE 01: CTA EXPANSION
     PHASE 02: CONTACT TYPOGRAPHY
     PHASE 03: ROUTE EXCHANGE
     PHASE 04: DOWNWARD SLIDING REVEAL
  ======================================= */

  if (!returningHome) {
    /* =====================================
       PHASE 01 — EXPAND CTA

       No canvas opacity animation.
       The capsule remains fully opaque.
    ===================================== */

    timeline.to(
      curtain,
      {
        clipPath: FULL_CANVAS,

        duration: config.coverDuration,

        ease: config.ease,
      },
      0,
    );

    /* =====================================
       PHASE 02 — CONTACT WORDMARK
    ===================================== */

    if (word) {
      timeline.to(
        word,
        {
          opacity: 1,

          yPercent: 0,

          scale: 1,

          duration: 0.42,

          ease: config.letterEase,
        },
        0.25,
      );
    }

    if (letters.length) {
      timeline.to(
        letters,
        {
          yPercent: 0,

          opacity: 1,

          duration: 0.34,

          stagger: config.letterStagger,

          ease: config.letterEase,
        },
        0.27,
      );
    }

    /* =====================================
       PHASE 03 — EXCHANGE PAGE

       The contact page becomes visible
       behind the fully expanded canvas.
    ===================================== */

    timeline.call(onExchange, [], config.exchangePosition);

    /* =====================================
       PHASE 04 — TYPOGRAPHIC EXIT

       Typography follows the downward
       direction of the transition canvas.

       No opacity fade-out.
    ===================================== */

    if (word) {
      timeline.to(
        word,
        {
          yPercent: 18,

          duration: 0.45,

          ease: config.revealEase,

          force3D: true,
        },
        config.exitPosition,
      );
    }

    /* =====================================
       PHASE 05 — DOWNWARD REVEAL

       The complete white canvas slides
       beyond the bottom of the viewport.

       This replaces the old fade-out.
    ===================================== */

    timeline.to(
      curtain,
      {
        yPercent: 101,

        duration: config.exitDuration,

        ease: config.revealEase,

        force3D: true,
      },
      config.exitPosition,
    );
  } else {

  /* =======================================
     REVERSE TRANSITION

     CONTACT -> HOME

     Independent upward reveal.

     No capsule contraction.
     No settling into CTA.
  ======================================= */
    const reverse = config.reverse;

    /* =====================================
       PHASE 01 — EXISTING WHITE COVER
    ===================================== */

    timeline.to(
      curtain,
      {
        opacity: 1,

        duration: reverse.coverDuration,

        ease: "power2.inOut",
      },
      0,
    );

    /* =====================================
       PHASE 02 — HOME WORDMARK
    ===================================== */

    if (word) {
      timeline.to(
        word,
        {
          opacity: 1,

          yPercent: 0,

          scale: 1,

          duration: 0.42,

          ease: "power3.out",
        },
        0.12,
      );
    }

    if (letters.length) {
      timeline.to(
        letters,
        {
          yPercent: 0,

          opacity: 1,

          duration: 0.34,

          stagger: 0.035,

          ease: "power3.out",
        },
        0.14,
      );
    }

    /* =====================================
       PHASE 03 — RESTORE HOMEPAGE
    ===================================== */

    timeline.call(onExchange, [], reverse.exchangePosition);

    /* =====================================
       PHASE 04 — TYPOGRAPHIC EXIT

       Typography follows the upward
       direction of the canvas.

       No opacity fade-out.
    ===================================== */

    if (word) {
      timeline.to(
        word,
        {
          yPercent: -18,

          duration: 0.45,

          ease: reverse.ease,

          force3D: true,
        },
        reverse.exitPosition,
      );
    }

    /* =====================================
       PHASE 05 — UPWARD REVEAL

       Complete canvas leaves through
       the top of the viewport.
    ===================================== */

    timeline.to(
      curtain,
      {
        yPercent: -101,

        duration: reverse.exitDuration,

        ease: reverse.ease,

        force3D: true,
      },
      reverse.exitPosition,
    );
  }

  /* =======================================
     START TRANSITION
  ======================================= */

  timeline.play(0);

  return timeline;
}

/* =========================================
   TRANSITION CLEANUP

   Restore the initial geometry before
   the next forward or reverse transition.
========================================= */

export function resetContactRouteTransition(curtain: HTMLElement) {
  gsap.killTweensOf(curtain);

  const typography = curtain.querySelectorAll(
    ".ctc-transition-word, .ctc-transition-letter",
  );

  gsap.killTweensOf(typography);

  gsap.set(curtain, {
    autoAlpha: 0,

    clipPath: FULL_CANVAS,

    x: 0,

    y: 0,

    xPercent: 0,

    yPercent: 0,

    scale: 1,
  });

  gsap.set(typography, {
    clearProps: "transform,opacity",
  });

  delete curtain.dataset.active;
}
