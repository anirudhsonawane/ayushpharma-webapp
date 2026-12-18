import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   EDITORIAL CURTAIN TRANSITION

   HOME → CONTACT
   CONTACT → HOME

   Continuous bottom-to-top reveal.
========================================= */

export const CONTACT_ROUTE_MOTION = {
  duration: 1.65,

  coverDuration: 0.58,

  typographyStart: 0.08,
  typographyDuration: 0.46,

  exchangePosition: 0.75,

  exitPosition: 1,
  exitDuration: 0.65,

  typographyOffset: 55,

  ease: "power4.inOut",
  typographyEase: "power3.out",
} as const;

export type ContactDestination = "home" | "contact";

interface RouteTransitionOptions {
  destination: ContactDestination;

  onExchange: () => void;

  onComplete: () => void;
}

/* =========================================
   CURTAIN GEOMETRY
========================================= */

const CURTAIN_CLIP = {
  initial: "inset(100% 0% 0% 0%)",

  covered: "inset(0% 0% 0% 0%)",

  exited: "inset(0% 0% 100% 0%)",
} as const;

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
  const { destination, onExchange, onComplete } = options;

  const config = CONTACT_ROUTE_MOTION;

  resetContactRouteTransition(curtain);

  curtain.dataset.destination = destination;

  curtain.dataset.active = "true";

  const activeWord = curtain.querySelector<HTMLElement>(
    `[data-ctc-word="${destination}"]`,
  );

  /* =======================================
     INITIAL CANVAS STATE
  ======================================= */

  gsap.set(curtain, {
    autoAlpha: 1,

    x: 0,
    y: 0,

    xPercent: 0,
    yPercent: 0,

    scale: 1,

    clipPath: CURTAIN_CLIP.initial,
  });

  if (activeWord) {
    gsap.set(activeWord, {
      x: 0,
      y: 0,

      yPercent: config.typographyOffset,

      opacity: 1,

      scale: 1,

      transformOrigin: "right bottom",

      force3D: true,
    });
  }

  let exchanged = false;

  function exchangeOnce() {
    if (exchanged) {
      return;
    }

    exchanged = true;

    onExchange();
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
      exchangeOnce();

      resetContactRouteTransition(curtain);

      onComplete();
    },
  });

  /* =======================================
     PHASE 01 — CURTAIN ENTRY
  ======================================= */

  timeline.to(
    curtain,
    {
      clipPath: CURTAIN_CLIP.covered,

      duration: config.coverDuration,
    },
    0,
  );

  /* =======================================
     PHASE 02 — TYPOGRAPHIC ENTRY
  ======================================= */

  if (activeWord) {
    timeline.to(
      activeWord,
      {
        yPercent: 0,

        duration: config.typographyDuration,

        ease: config.typographyEase,

        force3D: true,
      },
      config.typographyStart,
    );
  }

  /* =======================================
     PHASE 03 — HIDDEN ROUTE EXCHANGE
  ======================================= */

  timeline.call(exchangeOnce, [], config.exchangePosition);

  /* =======================================
     PHASE 04 — TYPOGRAPHIC EXIT
  ======================================= */

  if (activeWord) {
    timeline.to(
      activeWord,
      {
        y: () => -curtain.clientHeight,

        yPercent: 0,

        duration: config.exitDuration,

        ease: config.ease,

        force3D: true,
      },
      config.exitPosition,
    );
  }

  /* =======================================
     PHASE 05 — UPWARD CURTAIN EXIT
  ======================================= */

  timeline.to(
    curtain,
    {
      clipPath: CURTAIN_CLIP.exited,

      duration: config.exitDuration,

      ease: config.ease,
    },
    config.exitPosition,
  );

  timeline.play(0);

  return timeline;
}

/* =========================================
   TRANSITION CLEANUP
========================================= */

export function resetContactRouteTransition(curtain: HTMLElement) {
  const words = curtain.querySelectorAll<HTMLElement>(
    ".ctc-transition-word, .ctc-transition-letter",
  );

  gsap.killTweensOf(curtain);

  gsap.killTweensOf(words);

  gsap.set(curtain, {
    autoAlpha: 0,

    clipPath: CURTAIN_CLIP.initial,

    x: 0,
    y: 0,

    xPercent: 0,
    yPercent: 0,

    scale: 1,
  });

  gsap.set(words, {
    clearProps: "transform,opacity",
  });

  delete curtain.dataset.active;
}
