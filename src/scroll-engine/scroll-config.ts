/* =========================================
   AYUSH — MASTER SCROLL CONTROLLER

   0 = Homepage
   1 = About Us 01
   2 = About Us 02
   3 = Our Services
   4 = Why Choose Us
   5 = Founder Introduction
   6 = Founder Profile
   7 = Our Methodology
   8 = Trusted Clients

   9 = Monumental Footer
========================================= */

export const ABOUT_SCROLL_SEGMENTS = 9;
export const CLIENTS_STOP = 8;

/* =========================================
   MASTER ANIMATION CONTROLS
========================================= */

export const ABOUT_MOTION = {
  scroll: {
    distance: 0.85,

    forwardDuration: 1.6,
    reverseDuration: 1.6,

    ease: "power2.inOut",

    wheelThreshold: 12,
    wheelReverseThreshold: 36,
    touchThreshold: 25,

    gestureIdleDelay: 180,
    settleDelay: 180,

    tolerance: 2,
    markers: false,
  },

  parallax: {
    homeTravel: 36,

    homeScale: 0.98,

    copyTravel: 0.06,
    wordmarkTravel: 0.03,

    aboutHeadingTravel: 0.08,
    aboutCopyTravel: 0.13,

    aboutContentStart: 0.22,
  },

  background: {
    initialScale: 1.1,
    initialY: 3,

    duration: 0.95,

    ease: "power2.out",
  },

  heading: {
    start: 0.48,
    duration: 0.435,

    ease: "power4.out",
  },

  signature: {
    start: 0.65,
    duration: 0.35,
    distance: 18,

    ease: "power3.out",
  },
};

/* =========================================
   SERVICES -> WHY CHOOSE US
========================================= */

export const CONTENT_EXCHANGE_MOTION = {
  forwardDuration: 1.2,
  reverseDuration: 1.2,

  ease: "none",

  heading: {
    start: 0,
    end: 0.4,
    travel: 15,
  },

  cards: {
    start: 0,
    duration: 0.38,
    stagger: 0.035,
    travel: 12,
  },

  canvas: {
    start: 0.25,
    end: 0.78,
  },

  company: {
    start: 0.2,
    end: 1,
  },
};

/* =========================================
   NAVIGATION CONFIGURATION

   Footer navigation uses these same
   logical scroll destinations.
========================================= */

export const NAVIGATION_STOPS: Record<string, number> = {
  "#home": 0,
  "#about": 1,
  "#services": 3,
  "#experts": 6,
  "#founder-profile-title": 6,
  "#methodology": 7,
  "#trusted-clients": 8,
  "#contact": 9,
};

/* Forward and reverse transition timing. */
export const QUIET_LUXURY_MOTION = [
  { name: "Magnetic Canvas", duration: 1.3, ease: "power2.inOut" },
  { name: "Typographic Handoff", duration: 1.2, ease: "none" },
  { name: "Depth Exchange", duration: 1.5, ease: "power2.inOut" },
  { name: "Depth Exchange", duration: 1.5, ease: "power2.inOut" },
  { name: "Cinematic Centre-Out Split", duration: 1.4, ease: "power2.inOut" },
  { name: "Shared Portrait Split", duration: 1.4, ease: "power2.inOut" },
  { name: "Paper Unstack", duration: 1.3, ease: "power2.inOut" },
  { name: "Velocity Layers", duration: 1.4, ease: "none" },
  { name: "Monumental Lock", duration: 1.8, ease: "power3.inOut" },
] as const;

export const REVERSE_DEPTH_MOTION = {
  duration: 1.5,
  ease: "power2.inOut",
} as const;

/* Preserve the existing About Us 02 → About Us 01 reverse choreography. */
export const REVERSE_TIMING_EXCEPTIONS: readonly number[] = [1];

/* Segments 2 and 3 already use Depth Exchange in both directions. */
export const REVERSE_RENDER_EXCEPTIONS: readonly number[] = [1, 2, 3];
