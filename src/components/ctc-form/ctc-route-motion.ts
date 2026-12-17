import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   SHARED CTA EXPANSION

   HOME <-> CONTACT
========================================= */

export const CONTACT_ROUTE_MOTION = {
  duration: 1.55,

  coverDuration: 0.70,

  exchangePosition: 0.82,

  exitPosition: 0.92,

  exitDuration: 0.63,

  letterStagger: 0.025,

  ease: "power4.inOut",

  letterEase: "power3.out",
} as const;

export type ContactDestination = "home" | "contact";

interface RouteTransitionOptions {
  destination: ContactDestination;

  getOrigin?: () => HTMLElement | null;

  onExchange: () => void;

  onComplete: () => void;
}

/* =========================================
   CANVAS GEOMETRY
========================================= */

const FULL_CANVAS =
  "inset(0px 0px 0px 0px round 0px)";

function getCapsuleClip(
  curtain: HTMLElement,

  origin: HTMLElement | null,
): string {
  const viewport = curtain.getBoundingClientRect();

  const width = Math.max(
    1,
    viewport.width || window.innerWidth,
  );

  const height = Math.max(
    1,
    viewport.height || window.innerHeight,
  );

  let left = 0;

  let top = 0;

  let capsuleWidth = 0;

  let capsuleHeight = 0;

  /* Measure the actual clicked CTA. */

  if (
    origin?.isConnected &&
    origin.getClientRects().length > 0
  ) {
    const rect = origin.getBoundingClientRect();

    const x1 = Math.max(
      0,
      rect.left - viewport.left,
    );

    const y1 = Math.max(
      0,
      rect.top - viewport.top,
    );

    const x2 = Math.min(
      width,
      rect.right - viewport.left,
    );

    const y2 = Math.min(
      height,
      rect.bottom - viewport.top,
    );

    if (
      x2 - x1 >= 8 &&
      y2 - y1 >= 8 &&
      window.getComputedStyle(origin).visibility !== "hidden"
    ) {
      left = x1;

      top = y1;

      capsuleWidth = x2 - x1;

      capsuleHeight = y2 - y1;
    }
  }

  /* Fallback for direct contact visits or
     when the original trigger is offscreen. */

  if (!capsuleWidth || !capsuleHeight) {
    capsuleWidth = Math.min(width * 0.52, 240);

    capsuleHeight = Math.min(height * 0.12, 54);

    left = (width - capsuleWidth) / 2;

    top = (height - capsuleHeight) / 2;
  }

  const right = Math.max(
    0,
    width - left - capsuleWidth,
  );

  const bottom = Math.max(
    0,
    height - top - capsuleHeight,
  );

  const radius =
    Math.min(capsuleWidth, capsuleHeight) / 2;

  return (
    "inset(" +
    top + "px " +
    right + "px " +
    bottom + "px " +
    left + "px round " +
    radius + "px)"
  );
}

/* =========================================
   ACCESSIBILITY
========================================= */

export function prefersRouteReducedMotion() {
  return window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
}

/* =========================================
   MASTER ROUTE TRANSITION
========================================= */

export function playContactRouteTransition(
  curtain: HTMLElement,

  options: RouteTransitionOptions,
) {
  const {
    destination,

    getOrigin,

    onExchange,

    onComplete,
  } = options;

  const config = CONTACT_ROUTE_MOTION;

  const returningHome = destination === "home";

  curtain.dataset.destination = destination;

  const word = curtain.querySelector<HTMLElement>(
    '[data-ctc-word="' + destination + '"]',
  );

  const letters = word
    ? Array.from(
        word.querySelectorAll<HTMLElement>(
          ".ctc-transition-letter",
        ),
      )
    : [];

  const getOriginClip = () =>
    getCapsuleClip(
      curtain,
      getOrigin?.() ?? null,
    );

  /* =======================================
     RESET THE PREVIOUS TRANSITION
  ======================================= */

  gsap.set(curtain, {
    x: 0,

    y: 0,

    xPercent: 0,

    yPercent: 0,

    scale: 1,

    autoAlpha: 1,

    clipPath: FULL_CANVAS,
  });

  if (word) {
    gsap.set(word, {
      opacity: 0,

      yPercent: 12,

      scale: 0.96,

      transformOrigin: "center center",
    });
  }

  gsap.set(letters, {
    yPercent: 24,

    opacity: 0,

    force3D: true,
  });

  /* =======================================
     SHARED CTA INITIAL STATE
  ======================================= */

  gsap.set(curtain, {
    clipPath: returningHome
      ? FULL_CANVAS
      : getOriginClip(),

    opacity: 0,

    visibility: "visible",
  });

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

        clipPath: FULL_CANVAS,
      });

      onComplete();
    },
  });

  /* =======================================
     PHASE 01 — EXPAND THE ACTUAL CTA

     Forward:
     Button -> full viewport

     Reverse:
     White canvas covers Contact
  ======================================= */

  if (!returningHome) {
    timeline.to(
      curtain,
      {
        clipPath: FULL_CANVAS,

        duration: config.coverDuration,

        ease: config.ease,
      },
      0,
    );

    timeline.to(
      curtain,
      {
        opacity: 1,

        duration: 0.14,

        ease: "power2.out",
      },
      0,
    );
  } else {
    timeline.to(
      curtain,
      {
        opacity: 1,

        duration: 0.35,

        ease: "power2.inOut",
      },
      0,
    );
  }

  /* =======================================
     PHASE 02 — MONUMENTAL TYPOGRAPHY
  ======================================= */

  if (word) {
    timeline.to(
      word,
      {
        opacity: 1,

        yPercent: 0,

        scale: 1,

        duration: 0.45,

        ease: "power3.out",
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
      0.30,
    );
  }

  /* =======================================
     PHASE 03 — EXCHANGE ROUTE

     Both pages are concealed behind the
     fully expanded transition surface.
  ======================================= */

  timeline.call(
    onExchange,

    [],

    config.exchangePosition,
  );

  /* =======================================
     PHASE 04 — TYPOGRAPHY EXIT
  ======================================= */

  if (word) {
    timeline.to(
      word,
      {
        yPercent: -24,

        scale: 1.025,

        opacity: 0,

        duration: 0.42,

        ease: "power3.inOut",
      },
      config.exitPosition,
    );
  }

  /* =======================================
     PHASE 05 — DESTINATION REVEAL
  ======================================= */

  if (!returningHome) {
    /* Seamless white-to-white handoff. */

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
    /* Contract into the original CTA.

       Geometry is measured again after
       the homepage has been restored. */

    timeline.to(
      curtain,
      {
        clipPath: getOriginClip,

        duration: config.exitDuration,

        ease: config.ease,
      },
      config.exitPosition,
    );

    timeline.to(
      curtain,
      {
        opacity: 0,

        duration: 0.15,

        ease: "power2.out",
      },
      config.duration - 0.15,
    );
  }

  timeline.play(0);

  return timeline;
}

/* =========================================
   COMPLETE CLEANUP
========================================= */

export function resetContactRouteTransition(
  curtain: HTMLElement,
) {
  gsap.killTweensOf(curtain);

  gsap.killTweensOf(
    curtain.querySelectorAll(
      ".ctc-transition-word, .ctc-transition-letter",
    ),
  );

  gsap.set(curtain, {
    autoAlpha: 0,

    clipPath: FULL_CANVAS,

    x: 0,

    y: 0,

    xPercent: 0,

    yPercent: 0,

    scale: 1,
  });

  gsap.set(
    curtain.querySelectorAll(
      ".ctc-transition-word, .ctc-transition-letter",
    ),
    {
      clearProps: "transform,opacity",
    },
  );
}
