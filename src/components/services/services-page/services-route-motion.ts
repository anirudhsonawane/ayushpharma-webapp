import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   SERVICES — MINIMAL CURTAIN TRANSITION
   Option 1: Continuous bottom-to-top wipe
   with rising SERVICES / HOME wordmark.
   Matches /about & /contact timing (1.18s).
========================================= */

export const SERVICES_ROUTE_MOTION = {
  duration: 1.18,

  coverDuration: 0.44,

  typographyStart: 0.06,
  typographyDuration: 0.34,

  exchangePosition: 0.52,

  exitPosition: 0.66,
  exitDuration: 0.52,

  typographyOffset: 48,

  ease: "power4.inOut",
  typographyEase: "power3.out",
} as const;

export type ServicesDestination = "services" | "home";

interface ServicesRouteTransitionOptions {
  destination: ServicesDestination;
  onExchange: () => void;
  onComplete: () => void;
}

const CURTAIN_CLIP = {
  initial: "inset(100% 0% 0% 0%)",
  covered: "inset(0% 0% 0% 0%)",
  exited: "inset(0% 0% 100% 0%)",
} as const;

export function prefersServicesReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function playServicesRouteTransition(
  curtain: HTMLElement,
  options: ServicesRouteTransitionOptions,
) {
  const { destination, onExchange, onComplete } = options;
  const config = SERVICES_ROUTE_MOTION;

  resetServicesRouteTransition(curtain);

  curtain.dataset.destination = destination;
  curtain.dataset.active = "true";

  const activeWord = curtain.querySelector<HTMLElement>(
    `[data-services-word="${destination}"]`,
  );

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
    if (exchanged) return;
    exchanged = true;
    onExchange();
  }

  const timeline = gsap.timeline({
    paused: true,
    defaults: {
      ease: config.ease,
    },
    onComplete: () => {
      exchangeOnce();
      resetServicesRouteTransition(curtain);
      onComplete();
    },
  });

  // Phase 01 — Ocean curtain enters bottom-to-top
  timeline.to(
    curtain,
    {
      clipPath: CURTAIN_CLIP.covered,
      duration: config.coverDuration,
    },
    0,
  );

  // Phase 02 — Monumental wordmark rises inside curtain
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

  // Phase 03 — Swap route state behind curtain
  timeline.call(exchangeOnce, [], config.exchangePosition);

  // Phase 04 — Wordmark exits upward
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

  // Phase 05 — Curtain exits bottom-to-top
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

export function resetServicesRouteTransition(curtain: HTMLElement) {
  const words = curtain.querySelectorAll<HTMLElement>(".svp-transition-word");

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
