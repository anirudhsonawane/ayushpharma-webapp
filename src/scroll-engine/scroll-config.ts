/* AYUSH — CENTRALIZED SCROLL CONFIGURATION */

export const ABOUT_SCROLL_SEGMENTS = 9;

export const CLIENTS_STOP = 8;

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

/* UPDATED NAVIGATION */

export const NAVIGATION_STOPS: Record<string, number> = {
  "#home": 0,

  "#about": 1,
  "#about-heading": 1,

  "#services": 3,

  "#experts": 4,
  "#founder-profile-title": 4,

  "#founder-vision": 5,

  "#methodology": 6,

  "#company-overview-title": 7,

  "#trusted-clients": 8,

  "#contact": 9,
};

/* WEBSITE-WIDE MOTION REGISTRY */

export const QUIET_LUXURY_MOTION = [
  {
    name: "Monumental Drift",
    duration: 2.2,
    ease: "power3.inOut",
  },
  {
    name: "Triple Editorial Curtain",
    duration: 1.2,
    ease: "none",
  },
  {
    name: "Editorial Services Handoff",
    duration: 1.5,
    ease: "none",
  },
  {
    name: "Editorial Portrait Handoff",
    duration: 1.5,
    ease: "power2.inOut",
  },
  {
    name: "Founder Progressive Ink",
    duration: 1.5,
    ease: "none",
  },
  {
    name: "Founder to Precision Path",
    duration: 1.8,
    ease: "none",
  },
  {
    name: "Precision Path to Company Overview",
    duration: 1.4,
    ease: "none",
  },
  {
    name: "Velocity Layers",
    duration: 1.4,
    ease: "none",
  },
  {
    name: "Monumental Lock",
    duration: 1.8,
    ease: "power3.inOut",
  },
] as const;

/* LEGACY CONFIGURATION COMPATIBILITY */

export const REVERSE_DEPTH_MOTION = {
  duration: 1.5,
  ease: "power2.inOut",
} as const;

export const REVERSE_TIMING_EXCEPTIONS: readonly number[] = [0, 1, 3, 4, 6, 7];

export const REVERSE_RENDER_EXCEPTIONS: readonly number[] = [
  0, 1, 2, 3, 4, 6, 7,
];
