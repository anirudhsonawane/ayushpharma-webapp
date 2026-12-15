/* =========================================
   AYUSH PHARMA & ENGINEERING

   CENTRALIZED SCROLL CONFIGURATION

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
   MASTER SCROLL ANIMATION CONTROLS
========================================= */

export const ABOUT_MOTION = {
  /* =======================================
     GLOBAL SCROLL ENGINE
  ======================================= */

  scroll: {
    distance: 0.85,

    forwardDuration: 1.6,

    reverseDuration: 1.6,

    ease: "power2.inOut",

    /* WHEEL AND TRACKPAD */

    wheelThreshold: 12,

    wheelReverseThreshold: 36,

    /* MOBILE TOUCH */

    touchThreshold: 25,

    /* SCROLL BUFFER */

    gestureIdleDelay: 180,

    settleDelay: 180,

    /* SCROLL POSITION ACCURACY */

    tolerance: 2,

    markers: false,
  },

  /* =======================================
     HOMEPAGE -> ABOUT US

     MAGNETIC CANVAS
  ======================================= */

  parallax: {
    homeTravel: 36,

    homeScale: 0.98,

    copyTravel: 0.06,

    wordmarkTravel: 0.03,

    aboutHeadingTravel: 0.08,

    aboutCopyTravel: 0.13,

    aboutContentStart: 0.22,
  },

  /* =======================================
     ABOUT US BACKGROUND
  ======================================= */

  background: {
    initialScale: 1.1,

    initialY: 3,

    duration: 0.95,

    ease: "power2.out",
  },

  /* =======================================
     ABOUT US HEADING
  ======================================= */

  heading: {
    start: 0.48,

    duration: 0.435,

    ease: "power4.out",
  },

  /* =======================================
     ABOUT US SIGNATURE
  ======================================= */

  signature: {
    start: 0.65,

    duration: 0.35,

    distance: 18,

    ease: "power3.out",
  },
};

/* =========================================
   CONTENT EXCHANGE CONFIGURATION

   About Us 02 -> Services

   Services -> Why Choose Us

   Existing values preserved.
========================================= */

export const CONTENT_EXCHANGE_MOTION = {
  forwardDuration: 1.2,

  reverseDuration: 1.2,

  ease: "none",

  /* HEADING EXIT */

  heading: {
    start: 0,

    end: 0.4,

    travel: 15,
  },

  /* STAGGERED CONTENT EXIT */

  cards: {
    start: 0,

    duration: 0.38,

    stagger: 0.035,

    travel: 12,
  },

  /* INCOMING CANVAS */

  canvas: {
    start: 0.25,

    end: 0.78,
  },

  /* COMPANY OVERVIEW */

  company: {
    start: 0.2,

    end: 1,
  },
};

/* =========================================
   CENTRALIZED NAVIGATION STOPS

   Shared between:

   Navbar
   Hamburger menu
   Footer navigation
   Back to top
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

/* =========================================
   QUIET LUXURY — FORWARD SCROLL MOTION

   All forward section transitions
   are defined here.

   Reverse timing is configured
   separately below.
========================================= */

export const QUIET_LUXURY_MOTION = [
  /* =======================================
     01 — HOMEPAGE -> ABOUT US 01
  ======================================= */

  {
    name: "Magnetic Canvas",

    duration: 1.3,

    ease: "power2.inOut",
  },

  /* =======================================
     02 — ABOUT US 01 -> ABOUT US 02
  ======================================= */

  {
    name: "Typographic Handoff",

    duration: 1.2,

    ease: "none",
  },

  /* =======================================
     03 — ABOUT US 02 -> SERVICES
  ======================================= */

  {
    name: "Depth Exchange",

    duration: 1.5,

    ease: "power2.inOut",
  },

  /* =======================================
     04 — SERVICES -> WHY CHOOSE US
  ======================================= */

  {
    name: "Depth Exchange",

    duration: 1.5,

    ease: "power2.inOut",
  },

  /* =======================================
     05 — WHY CHOOSE US -> FOUNDER

     UPDATED

     Dramatic Portrait Aperture Reveal

     Portrait emergence
     Cinematic canvas expansion
     Outward typography movement
     Staggered statement panels
     Founder identity settlement
  ======================================= */

  {
    name: "Cinematic Centre-Out Split",

    duration: 1.8,

    ease: "power3.inOut",
  },

  /* =======================================
     06 — FOUNDER -> FOUNDER PROFILE
  ======================================= */

  {
    name: "Shared Portrait Split",

    duration: 1.4,

    ease: "power2.inOut",
  },

  /* =======================================
     07 — FOUNDER PROFILE -> METHODOLOGY
  ======================================= */

  {
    name: "Paper Unstack",

    duration: 1.3,

    ease: "power2.inOut",
  },

  /* =======================================
     08 — METHODOLOGY -> TRUSTED CLIENTS
  ======================================= */

  {
    name: "Velocity Layers",

    duration: 1.4,

    ease: "none",
  },

  /* =======================================
     09 — TRUSTED CLIENTS -> FOOTER
  ======================================= */

  {
    name: "Monumental Lock",

    duration: 1.8,

    ease: "power3.inOut",
  },
] as const;

/* =========================================
   GLOBAL REVERSE SCROLL CONFIGURATION

   All reverse transitions use
   the unified Depth Exchange effect.
========================================= */

export const REVERSE_DEPTH_MOTION = {
  duration: 1.5,

  ease: "power2.inOut",
} as const;

/* =========================================
   REVERSE TIMING EXCEPTIONS

   About Us 02 -> About Us 01

   Preserve the original reverse
   duration and choreography.
========================================= */

export const REVERSE_TIMING_EXCEPTIONS: readonly number[] = [1];

/* =========================================
   REVERSE RENDER EXCEPTIONS

   Segment 1:
   Original About Us reverse animation.

   Segment 2:
   Already uses Depth Exchange.

   Segment 3:
   Already uses Depth Exchange.
========================================= */

export const REVERSE_RENDER_EXCEPTIONS: readonly number[] = [
  1,

  2,

  3,
];
