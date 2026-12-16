import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   EDITORIAL KINETIC HANDOFF
========================================= */

export const CONTACT_ROUTE_MOTION = {
  duration: 1.6,
  coverDuration: 0.62,
  exchangePosition: 0.8,
  exitPosition: 0.96,
  exitDuration: 0.64,
  letterStagger: 0.025,
  ease: "power4.inOut",
  letterEase: "power3.inOut",
} as const;

export type ContactDestination = "home" | "contact";

interface RouteTransitionOptions {
  destination: ContactDestination;
  onExchange: () => void;
  onComplete: () => void;
}

/* =========================================
   REDUCED MOTION
========================================= */

export function prefersRouteReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* =========================================
   EDITORIAL PAGE TRANSITION
========================================= */

export function playContactRouteTransition(
  curtain: HTMLElement,
  options: RouteTransitionOptions,
) {
  const { destination, onExchange, onComplete } = options;

  const config = CONTACT_ROUTE_MOTION;

  const returningHome = destination === "home";

  /* Select the correct destination word. */

  curtain.dataset.destination = destination;

  const word = curtain.querySelector<HTMLElement>(
    `[data-ctc-word="${destination}"]`,
  );

  const letters = word
    ? Array.from(word.querySelectorAll<HTMLElement>(".ctc-transition-letter"))
    : [];

  const metadata = curtain.querySelector<HTMLElement>(".ctc-transition-meta");

  const rule = curtain.querySelector<HTMLElement>(".ctc-transition-rule");

  /* =======================================
     INITIAL TRANSITION GEOMETRY

     Forward: bottom to top.
     Reverse: top to bottom.

     No width, height or layout animation.
  ======================================= */

  const startY = returningHome ? -101 : 101;

  const endY = returningHome ? 101 : -101;

  gsap.set(curtain, {
    yPercent: startY,
    autoAlpha: 1,
    force3D: true,
  });

  gsap.set(letters, {
    yPercent: 110,
    opacity: 0,
    force3D: true,
  });

  if (metadata) {
    gsap.set(metadata, {
      y: 12,
      opacity: 0,
    });
  }

  if (rule) {
    gsap.set(rule, {
      scaleX: 0,
      transformOrigin: "left center",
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
      gsap.set(curtain, {
        autoAlpha: 0,
        yPercent: 0,
      });

      onComplete();
    },
  });

  /* =======================================
     PHASE 01 — CANVAS COVER
  ======================================= */

  timeline.to(
    curtain,
    {
      yPercent: 0,
      duration: config.coverDuration,
    },
    0,
  );

  /* =======================================
     PHASE 02 — KINETIC WORDMARK

     CONTACT / HOME
  ======================================= */

  if (letters.length) {
    timeline.to(
      letters,
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.42,
        stagger: config.letterStagger,
        ease: config.letterEase,
      },
      0.19,
    );
  }

  /* Editorial metadata reveal. */

  if (metadata) {
    timeline.to(
      metadata,
      {
        y: 0,
        opacity: 1,
        duration: 0.35,
        ease: "power3.out",
      },
      0.28,
    );
  }

  /* Bottom architectural rule. */

  if (rule) {
    timeline.to(
      rule,
      {
        scaleX: 1,
        duration: 0.4,
        ease: "power3.out",
      },
      0.3,
    );
  }

  /* =======================================
     PHASE 03 — ROUTE EXCHANGE

     Both pages are fully concealed
     while the route content changes.
  ======================================= */

  timeline.call(onExchange, [], config.exchangePosition);

  /* =======================================
     PHASE 04 — TYPOGRAPHIC EXIT
  ======================================= */

  if (letters.length) {
    timeline.to(
      letters,
      {
        yPercent: -110,
        opacity: 0,
        duration: 0.35,
        stagger: config.letterStagger,
        ease: config.letterEase,
      },
      0.96,
    );
  }

  if (metadata) {
    timeline.to(
      metadata,
      {
        y: -12,
        opacity: 0,
        duration: 0.25,
      },
      0.96,
    );
  }

  if (rule) {
    timeline.to(
      rule,
      {
        opacity: 0,
        duration: 0.28,
      },
      0.98,
    );
  }

  /* =======================================
     PHASE 05 — REVEAL DESTINATION PAGE
  ======================================= */

  timeline.to(
    curtain,
    {
      yPercent: endY,
      duration: config.exitDuration,
      ease: config.ease,
    },
    config.exitPosition,
  );

  /* Restore line opacity on every play. */

  if (rule) {
    gsap.set(rule, {
      opacity: 1,
    });
  }

  timeline.play(0);

  return timeline;
}

/* =========================================
   TRANSITION CLEANUP
========================================= */

export function resetContactRouteTransition(curtain: HTMLElement) {
  gsap.killTweensOf(curtain);

  gsap.set(curtain, {
    autoAlpha: 0,
    yPercent: 0,
  });
}
