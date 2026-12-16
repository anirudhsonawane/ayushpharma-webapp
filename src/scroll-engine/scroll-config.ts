/* =========================================
   AYUSH PHARMA & ENGINEERING

   CENTRALIZED SCROLL CONFIGURATION

   0 = Homepage
   1 = About Us 01
   2 = About Us 02
   3 = Our Services
   4 = Our Methodology
   5 = Why Choose Us
   6 = Founder Introduction
   7 = Founder Profile
   8 = Trusted Clients
   9 = Monumental Footer

   UPDATED:

   Founder Introduction <-> Founder Profile

   Forward:
   Shared Portrait Split

   Reverse:
   Original Shared Portrait Split,
   played backwards.

   No duplicate founder portrait.
   No separate reverse snapshot.
   No Depth Exchange for this segment.

   All other transitions preserved.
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

    /* =====================================
       WHEEL AND TRACKPAD
    ===================================== */

    wheelThreshold: 12,

    wheelReverseThreshold: 36,

    /* =====================================
       MOBILE TOUCH
    ===================================== */

    touchThreshold: 25,

    /* =====================================
       SCROLL BUFFER
    ===================================== */

    gestureIdleDelay: 180,

    settleDelay: 180,

    /* =====================================
       SCROLL POSITION ACCURACY
    ===================================== */

    tolerance: 2,

    markers: false,
  },

  /* =======================================
     HOMEPAGE -> ABOUT US

     MONUMENTAL HANDOFF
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

   About Us 02 -> Our Services

   Our Services -> Why Choose Us

   Existing values preserved.
========================================= */

export const CONTENT_EXCHANGE_MOTION = {
  forwardDuration: 1.2,

  reverseDuration: 1.2,

  ease: "none",

  /* =======================================
     HEADING EXIT
  ======================================= */

  heading: {
    start: 0,

    end: 0.4,

    travel: 15,
  },

  /* =======================================
     STAGGERED CONTENT EXIT
  ======================================= */

  cards: {
    start: 0,

    duration: 0.38,

    stagger: 0.035,

    travel: 12,
  },

  /* =======================================
     INCOMING CANVAS
  ======================================= */

  canvas: {
    start: 0.25,

    end: 0.78,
  },

  /* =======================================
     COMPANY OVERVIEW
  ======================================= */

  company: {
    start: 0.2,

    end: 1,
  },
};

/* =========================================
   CENTRALIZED NAVIGATION STOPS

   Shared between:

   - Navbar
   - Hamburger menu
   - Footer navigation
   - Back to top
========================================= */

export const NAVIGATION_STOPS: Record<string, number> = {
  "#home": 0,
  "#about": 1,
  "#services": 3,
  "#methodology": 4,
  "#experts": 7,
  "#founder-profile-title": 7,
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
  { name: "Monumental Handoff", duration: 2.2, ease: "power3.inOut" },
  { name: "Typographic Handoff", duration: 1.2, ease: "none" },
  { name: "Depth Exchange", duration: 1.5, ease: "power2.inOut" },
  { name: "Services to Precision Path", duration: 1.5, ease: "none" },
  { name: "Precision Path to Why Us", duration: 1.5, ease: "none" },
  { name: "Cinematic Centre-Out Split", duration: 1.8, ease: "power3.inOut" },
  { name: "Shared Portrait Split", duration: 1.4, ease: "power2.inOut" },
  { name: "Velocity Layers", duration: 1.4, ease: "none" },
  { name: "Monumental Lock", duration: 1.8, ease: "power3.inOut" },
] as const;

/* =========================================
   GLOBAL REVERSE SCROLL CONFIGURATION

   Default reverse animation:

   DEPTH EXCHANGE

   Applied to all eligible transitions.

   Individual exceptions are configured
   below.
========================================= */

export const REVERSE_DEPTH_MOTION = {
  duration: 1.5,

  ease: "power2.inOut",
} as const;

/* =========================================
   REVERSE TIMING EXCEPTIONS

   These segments use their original
   forward timing when scrolling upwards.

   SEGMENT 1:

   About Us 02 -> About Us 01

   Duration: 1.2 seconds
   Ease: none

   SEGMENT 5:

   Our Vision -> Meet the Founder

   Duration: 1.4 seconds
   Ease: power2.inOut

   This ensures that the founder portrait
   travels back to the centre at exactly
   the same speed as its opening movement.
========================================= */

export const REVERSE_TIMING_EXCEPTIONS: readonly number[] = [0, 1, 3, 4, 6, 7];

/* =========================================
   REVERSE RENDER EXCEPTIONS

   These segments bypass the global
   reverse Depth Exchange renderer.

   Instead, scroll-controller.ts uses
   renderScene(logical), which renders
   the original transition according
   to the current master progress.

   SEGMENT 1:
   Preserve original About Us reverse.

   SEGMENT 2:
   Already uses Depth Exchange.

   SEGMENT 3:
   Already uses Depth Exchange.

   SEGMENT 5:
   Restore the original Shared Portrait
   Split animation in reverse.

   The portrait remains mounted in the
   same physical founder stage throughout
   the transition.

   No temporary snapshot is created.
========================================= */

export const REVERSE_RENDER_EXCEPTIONS: readonly number[] = [0, 1, 2, 3, 4, 6, 7];
