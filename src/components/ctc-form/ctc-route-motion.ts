import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   SHARED CTA EXPANSION
   INDEPENDENT REVERSE REVEAL
========================================= */

export const CONTACT_ROUTE_MOTION = {
  duration: 1.55,

  coverDuration: 0.7,

  exchangePosition: 0.82,

  exitPosition: 0.92,

  exitDuration: 0.63,

  letterStagger: 0.025,

  ease: "power4.inOut",

  letterEase: "power3.out",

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

const FULL_CANVAS = "inset(0px 0px 0px 0px round 0px)";

/* =========================================
   CTA GEOMETRY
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

  const word = curtain.querySelector<HTMLElement>(
    `[data-ctc-word="${destination}"]`,
  );

  const letters = word
    ? Array.from(word.querySelectorAll<HTMLElement>(".ctc-transition-letter"))
    : [];

  /* =======================================
     RESET INITIAL GEOMETRY
  ======================================= */

  gsap.set(curtain, {
    x: 0,
    y: 0,
    xPercent: 0,
    yPercent: 0,
    scale: 1,
    opacity: 0,
    visibility: "visible",
    clipPath: FULL_CANVAS,
    force3D: true,
  });

  if (word) {
    gsap.set(word, {
      opacity: 0,
      yPercent: 18,
      scale: 0.97,
      transformOrigin: "center center",
    });
  }

  gsap.set(letters, {
    yPercent: 30,
    opacity: 0,
    force3D: true,
  });

  /* =======================================
     FORWARD TRANSITION

     Actual CTA geometry is used only
     while entering the contact page.
  ======================================= */

  if (!returningHome) {
    gsap.set(curtain, {
      clipPath: getCapsuleClip(curtain, getOrigin?.() ?? null),
    });
  }

  /* =======================================
     MASTER TIMELINE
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
     HOME -> CONTACT
  ======================================= */

  if (!returningHome) {
    timeline.to(
      curtain,
      {
        opacity: 1,
        duration: 0.14,
        ease: "power2.out",
      },
      0,
    );

    timeline.to(
      curtain,
      {
        clipPath: FULL_CANVAS,
        duration: config.coverDuration,
      },
      0,
    );

    if (word) {
      timeline.to(
        word,
        {
          opacity: 1,
          yPercent: 0,
          scale: 1,
          duration: 0.45,
          ease: config.letterEase,
        },
        0.29,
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
        0.3,
      );
    }

    /* Exchange the page while covered. */

    timeline.call(onExchange, [], config.exchangePosition);

    if (word) {
      timeline.to(
        word,
        {
          yPercent: -25,
          opacity: 0,
          scale: 1.025,
          duration: 0.42,
          ease: "power3.inOut",
        },
        config.exitPosition,
      );
    }

    /* White-to-white contact reveal. */

    timeline.to(
      curtain,
      {
        opacity: 0,
        duration: config.exitDuration,
        ease: "power2.inOut",
      },
      config.exitPosition,
    );
  } else {

  /* =======================================
     CONTACT -> HOME

     INDEPENDENT FULL-SCREEN REVEAL

     No button geometry.
     No capsule contraction.
     No settling into the original CTA.
  ======================================= */
    const reverse = config.reverse;

    timeline.to(
      curtain,
      {
        opacity: 1,
        duration: reverse.coverDuration,
        ease: "power2.inOut",
      },
      0,
    );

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

    /* Restore homepage behind white canvas. */

    timeline.call(onExchange, [], reverse.exchangePosition);

    if (word) {
      timeline.to(
        word,
        {
          yPercent: -18,
          opacity: 0,
          duration: 0.38,
          ease: "power3.inOut",
        },
        reverse.exitPosition,
      );
    }

    /* Full-screen upward architectural wipe. */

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

  timeline.play(0);

  return timeline;
}

/* =========================================
   TRANSITION CLEANUP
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
