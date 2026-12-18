import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useLayoutEffect } from "react";

import type { RefObject } from "react";

/* =========================================
   REGISTER GSAP SCROLLTRIGGER
========================================= */

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   ABOUT US — MASTER MOTION CONTROLLER

   MONUMENTAL EDITORIAL REVEAL
   LAYERED PAPER PORTRAIT
   REVERSIBLE SCROLL ANIMATIONS
========================================= */

/* =========================================
   01 — MASTER ANIMATION CONFIGURATION
========================================= */

export const ABOUT_MOTION = {
  /* Global scroll smoothness */

  scrub: 0.55,

  mobileScrub: 0.35,

  /* Monumental ABOUT typography */

  wordmark: {
    start: "top 98%",

    end: "top 18%",

    travel: 125,

    duration: 1.3,

    ease: "power3.out",
  },

  /* Editorial headline */

  headline: {
    start: "top 98%",

    end: "top 62%",

    travel: 115,

    duration: 0.85,

    stagger: 0.095,

    ease: "power3.out",
  },

  /* Section label */

  label: {
    travel: 12,

    duration: 0.45,

    ease: "power2.out",
  },

  /* Company paragraphs */

  paragraph: {
    start: "top 99%",

    end: "top 72%",

    travel: 105,

    duration: 1,

    ease: "power2.out",
  },

  /* =======================================
     LAYERED FOUNDER PORTRAIT
  ======================================= */

  founder: {
    start: "top 99%",

    end: "top 50%",

    travel: 65,

    mobileTravel: 40,

    duration: 1.6,

    ease: "power3.out",

    /* Background blue paper */

    paper: {
      initialRotation: 12,

      initialScale: 0.97,

      initialTravel: 75,

      mobileTravel: 45,

      duration: 0.95,

      ease: "power3.out",
    },

    /* Foreground Polaroid */

    portrait: {
      initialRotation: -12,

      initialScale: 0.98,

      duration: 1.35,

      delay: 0.25,

      ease: "power3.out",
    },
  },

  /* Handwritten founder information */

  details: {
    start: "top 97%",

    end: "top 77%",

    duration: 0.8,

    ease: "power2.out",
  },

  /* Optional editorial photograph */

  image: {
    start: "top 99%",

    end: "top 32%",

    scale: 1.045,

    travel: 3,

    duration: 1.2,

    ease: "power2.out",
  },
} as const;

/* =========================================
   02 — CLIP PATH CONFIGURATION
========================================= */

const MASKS = {
  visible: "inset(0% 0% 0% 0%)",

  hiddenFromBottom: "inset(0% 0% 100% 0%)",

  hiddenFromTop: "inset(100% 0% 0% 0%)",

  hiddenFromRight: "inset(0% 100% 0% 0%)",

  /* =======================================
     PORTRAIT MASKS

     Extra outer clearance ensures that
     shadows and rotating paper edges
     are not clipped after the reveal.
  ======================================= */

  portraitHidden: "inset(100% 0% 0% 0%)",

  portraitVisible: "inset(-20% -20% -20% -20%)",
} as const;

/* =========================================
   03 — CSS VARIABLE READER

   Keep responsive animation geometry
   synchronized with the CSS design.

   Rotation and offset values are read
   directly from the About Us section.
========================================= */

function readNumericVariable(
  element: HTMLElement,

  property: string,

  fallback: number,
): number {
  const value = window.getComputedStyle(element).getPropertyValue(property);

  const numericValue = Number.parseFloat(value);

  return Number.isFinite(numericValue) ? numericValue : fallback;
}

/* =========================================
   04 — LAYERED PORTRAIT ANIMATION

   Single coordinated ScrollTrigger.

   PHASE 01:
   Blue paper rises into view.

   PHASE 02:
   Polaroid enters above the paper.

   PHASE 03:
   Both layers settle independently.

   Reverse scrolling plays the exact
   same timeline backwards.
========================================= */

function createLayeredPortraitMotion(
  section: HTMLElement,

  founder: HTMLElement,

  isMobile: boolean,

  scrub: number,
) {
  const config = ABOUT_MOTION.founder;

  /* =======================================
     REQUIRED PORTRAIT ELEMENTS
  ======================================= */

  const paper = founder.querySelector<HTMLElement>(".ape-about-portrait-paper");

  const portrait = founder.querySelector<HTMLElement>(".ape-about-polaroid");

  if (!paper || !portrait) {
    return;
  }

  /* =======================================
     RESPONSIVE FINAL GEOMETRY

     CSS remains the source of truth
     for the final paper composition.
  ======================================= */

  const paperRotation = () =>
    readNumericVariable(
      section,

      "--about-paper-rotation",

      isMobile ? 4 : 5,
    );

  const portraitRotation = () =>
    readNumericVariable(
      section,

      "--about-polaroid-rotation",

      isMobile ? -2 : -3,
    );

  const paperOffsetX = () =>
    readNumericVariable(
      section,

      "--about-paper-offset-x",

      isMobile ? 3 : 5,
    );

  const paperOffsetY = () =>
    readNumericVariable(
      section,

      "--about-paper-offset-y",

      isMobile ? 2 : 3,
    );

  /* =======================================
     MASTER PORTRAIT TIMELINE

     The stationary founder element
     controls ScrollTrigger geometry.

     Neither the moving photograph nor
     the moving paper is used as trigger.
  ======================================= */

  const timeline = gsap.timeline({
    scrollTrigger: {
      id: "ape-about-founder",

      trigger: founder,

      start: config.start,

      end: config.end,

      scrub,

      invalidateOnRefresh: true,
    },
  });

  /* =======================================
     PHASE 01 — BACKGROUND BLUE PAPER

     Initially aligned beneath the
     photograph with a stronger rotation.

     Rises and settles into the final
     offset position.
  ======================================= */

  timeline.fromTo(
    paper,

    {
      x: 0,

      y: isMobile ? config.paper.mobileTravel : config.paper.initialTravel,

      xPercent: 0,

      yPercent: 0,

      rotation: config.paper.initialRotation,

      scale: config.paper.initialScale,

      clipPath: MASKS.portraitHidden,

      transformOrigin: "center center",
    },

    {
      x: 0,

      y: 0,

      xPercent: paperOffsetX,

      yPercent: paperOffsetY,

      rotation: paperRotation,

      scale: 1,

      clipPath: MASKS.portraitVisible,

      duration: config.paper.duration,

      ease: config.paper.ease,

      force3D: true,

      immediateRender: true,
    },

    0,
  );

  /* =======================================
     PHASE 02 — FOREGROUND POLAROID

     Starts slightly later than the blue
     paper, creating a layered reveal.

     No alteration to the actual image
     dimensions or surrounding layout.
  ======================================= */

  timeline.fromTo(
    portrait,

    {
      x: 0,

      y: isMobile ? config.mobileTravel : config.travel,

      xPercent: 0,

      yPercent: 0,

      rotation: config.portrait.initialRotation,

      scale: config.portrait.initialScale,

      clipPath: MASKS.portraitHidden,

      transformOrigin: "center center",
    },

    {
      x: 0,

      y: 0,

      xPercent: 0,

      yPercent: 0,

      rotation: portraitRotation,

      scale: 1,

      clipPath: MASKS.portraitVisible,

      duration: config.portrait.duration,

      ease: config.portrait.ease,

      force3D: true,

      immediateRender: true,
    },

    config.portrait.delay,
  );

  return timeline;
}

/* =========================================
   05 — MASTER ABOUT US MOTION HOOK
========================================= */

export function useAboutMotion(sectionRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const config = ABOUT_MOTION;

    const media = gsap.matchMedia();

    let disposed = false;

    let refreshFrame = 0;

    /* =====================================
       SCHEDULE SCROLLTRIGGER REFRESH
    ===================================== */

    const scheduleRefresh = () => {
      if (disposed) {
        return;
      }

      window.cancelAnimationFrame(refreshFrame);

      refreshFrame = window.requestAnimationFrame(() => {
        if (!disposed) {
          ScrollTrigger.refresh();
        }
      });
    };

    /* =====================================
       RESPONSIVE MOTION ENVIRONMENT
    ===================================== */

    media.add(
      {
        desktop: "(min-width: 601px)",

        mobile: "(max-width: 600px)",

        reducedMotion: "(prefers-reduced-motion: reduce)",
      },

      (context) => {
        const conditions = context.conditions;

        /* =================================
           REDUCED MOTION

           CSS preserves the final layered
           portrait without animation.
        ================================= */

        if (conditions?.reducedMotion) {
          return;
        }

        const isMobile = Boolean(conditions?.mobile);

        const scrub = isMobile ? config.mobileScrub : config.scrub;

        /* =================================
           REQUIRED DOM ELEMENTS
        ================================= */

        const title = section.querySelector<HTMLElement>(".ape-about-title");

        const wordmark = section.querySelector<SVGSVGElement>(
          ".ape-about-wordmark",
        );

        const introduction = section.querySelector<HTMLElement>(
          ".ape-about-introduction",
        );

        const headlineLines = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-about-headline-line"),
        );

        const sectionLabel = section.querySelector<HTMLElement>(
          ".ape-about-section-label",
        );

        const paragraphs = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-about-paragraph-mask"),
        );

        const founder =
          section.querySelector<HTMLElement>(".ape-about-founder");

        const founderDetails = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-about-detail-row"),
        );

        const editorialFigure = section.querySelector<HTMLElement>(
          ".ape-about-editorial-image",
        );

        const editorialMask = section.querySelector<HTMLElement>(
          ".ape-about-editorial-image-mask",
        );

        const editorialPhoto = section.querySelector<HTMLImageElement>(
          ".ape-about-editorial-photo",
        );

        /* =================================
           PHASE 01 — ABOUT ENTRY

           Original animation preserved.
        ================================= */

        if (title && wordmark) {
          gsap.fromTo(
            wordmark,

            {
              yPercent: config.wordmark.travel,
            },

            {
              yPercent: 0,

              duration: config.wordmark.duration,

              ease: config.wordmark.ease,

              force3D: true,

              scrollTrigger: {
                id: "ape-about-wordmark",

                trigger: section,

                start: config.wordmark.start,

                end: config.wordmark.end,

                scrub,

                invalidateOnRefresh: true,
              },
            },
          );
        }

        /* =================================
           PHASE 02 — EDITORIAL HEADLINE
        ================================= */

        if (introduction && headlineLines.length) {
          const headlineTimeline = gsap.timeline({
            scrollTrigger: {
              id: "ape-about-headline",

              trigger: introduction,

              start: config.headline.start,

              end: config.headline.end,

              scrub,

              invalidateOnRefresh: true,
            },
          });

          /* Section label reveal */

          if (sectionLabel) {
            headlineTimeline.fromTo(
              sectionLabel,

              {
                y: config.label.travel,

                clipPath: MASKS.hiddenFromBottom,
              },

              {
                y: 0,

                clipPath: MASKS.visible,

                duration: config.label.duration,

                ease: config.label.ease,
              },

              0,
            );
          }

          /* Staggered headline reveal */

          headlineTimeline.fromTo(
            headlineLines,

            {
              yPercent: config.headline.travel,
            },

            {
              yPercent: 0,

              duration: config.headline.duration,

              stagger: config.headline.stagger,

              ease: config.headline.ease,

              force3D: true,
            },

            0.04,
          );
        }

        /* =================================
           PHASE 03 — COMPANY INTRODUCTION
        ================================= */

        paragraphs.forEach((mask, index) => {
          const paragraph = mask.querySelector<HTMLElement>(
            ".ape-about-paragraph",
          );

          if (!paragraph) {
            return;
          }

          gsap.fromTo(
            paragraph,

            {
              yPercent: config.paragraph.travel,
            },

            {
              yPercent: 0,

              duration: config.paragraph.duration,

              ease: config.paragraph.ease,

              force3D: true,

              scrollTrigger: {
                id: `ape-about-paragraph-${index + 1}`,

                trigger: mask,

                start: config.paragraph.start,

                end: config.paragraph.end,

                scrub,

                invalidateOnRefresh: true,
              },
            },
          );
        });

        /* =================================
           PHASE 04 — LAYERED PORTRAIT

           Replaces the original single
           Polaroid reveal.

           The existing founder container
           remains completely stationary.
        ================================= */

        if (founder) {
          createLayeredPortraitMotion(
            section,

            founder,

            isMobile,

            scrub,
          );
        }

        /* =================================
           PHASE 05 — FOUNDER INFORMATION

           Original handwritten reveal
           animation remains unchanged.
        ================================= */

        founderDetails.forEach((row, index) => {
          const value = row.querySelector<HTMLElement>(
            ".ape-about-detail-value",
          );

          if (!value) {
            return;
          }

          const detailTimeline = gsap.timeline({
            scrollTrigger: {
              id: `ape-about-founder-detail-${index + 1}`,

              trigger: row,

              start: config.details.start,

              end: config.details.end,

              scrub,

              invalidateOnRefresh: true,
            },
          });

          /* Reveal information row */

          detailTimeline.fromTo(
            row,

            {
              clipPath: MASKS.hiddenFromRight,
            },

            {
              clipPath: MASKS.visible,

              duration: config.details.duration,

              ease: config.details.ease,
            },

            0,
          );

          /* Reveal handwritten value */

          detailTimeline.fromTo(
            value,

            {
              clipPath: MASKS.hiddenFromRight,
            },

            {
              clipPath: MASKS.visible,

              duration: config.details.duration,

              ease: config.details.ease,
            },

            0.08,
          );
        });

        /* =================================
           PHASE 06 — OPTIONAL PHOTOGRAPH

           Compatibility retained.

           Nothing is rendered unless the
           corresponding DOM elements exist.
        ================================= */

        if (editorialFigure && editorialMask && editorialPhoto) {
          const imageTimeline = gsap.timeline({
            scrollTrigger: {
              id: "ape-about-editorial-image",

              trigger: editorialFigure,

              start: config.image.start,

              end: config.image.end,

              scrub,

              invalidateOnRefresh: true,
            },
          });

          imageTimeline.fromTo(
            editorialMask,

            {
              clipPath: MASKS.hiddenFromBottom,
            },

            {
              clipPath: MASKS.visible,

              duration: config.image.duration,

              ease: config.image.ease,
            },

            0,
          );

          imageTimeline.fromTo(
            editorialPhoto,

            {
              scale: config.image.scale,

              yPercent: -config.image.travel,
            },

            {
              scale: 1,

              yPercent: 0,

              duration: config.image.duration,

              ease: config.image.ease,

              force3D: true,
            },

            0,
          );
        }
      },

      section,
    );

    /* =====================================
       06 — PRELOADER SYNCHRONIZATION
    ===================================== */

    window.addEventListener(
      "intro:complete",

      scheduleRefresh,
    );

    /* =====================================
       07 — FONT LOADING SYNCHRONIZATION
    ===================================== */

    if ("fonts" in document) {
      void document.fonts.ready.then(() => {
        scheduleRefresh();
      });
    }

    /* =====================================
       08 — IMAGE LOADING SYNCHRONIZATION
    ===================================== */

    const images = Array.from(
      section.querySelectorAll<HTMLImageElement>("img"),
    );

    images.forEach((image) => {
      image.addEventListener(
        "load",

        scheduleRefresh,
      );

      image.addEventListener(
        "error",

        scheduleRefresh,
      );
    });

    /* =====================================
       09 — BROWSER HISTORY RESTORATION
    ===================================== */

    window.addEventListener(
      "pageshow",

      scheduleRefresh,
    );

    /* Initial measurement */

    scheduleRefresh();

    /* =====================================
       10 — COMPLETE CLEANUP

       Scoped GSAP cleanup prevents
       duplicate triggers and stale
       transforms during React HMR.

       Landing, footer and contact motion
       controllers are not affected.
    ===================================== */

    return () => {
      disposed = true;

      window.cancelAnimationFrame(refreshFrame);

      window.removeEventListener(
        "intro:complete",

        scheduleRefresh,
      );

      window.removeEventListener(
        "pageshow",

        scheduleRefresh,
      );

      images.forEach((image) => {
        image.removeEventListener(
          "load",

          scheduleRefresh,
        );

        image.removeEventListener(
          "error",

          scheduleRefresh,
        );
      });

      media.revert();
    };
  }, [sectionRef]);
}
