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

   MOTION SYSTEM:
   MONUMENTAL EDITORIAL REVEAL

   - Native document scrolling
   - Vertical masked typography
   - Staggered headline reveal
   - Founder photograph entrance
   - Scroll-driven writing reveal
   - Editorial image reveal
   - Continuous reverse scrolling

   No scroll hijacking.
   No wheel interception.
   No forced page snapping.
========================================= */

/* =========================================
   01 — MASTER ANIMATION CONFIGURATION
========================================= */

export const ABOUT_MOTION = {
  /* =======================================
     GLOBAL SCROLL SMOOTHNESS

     Numeric scrub controls the time taken
     for animation progress to catch up
     with the actual scroll position.
  ======================================= */

  scrub: 0.55,

  mobileScrub: 0.35,

  /* =======================================
     MONUMENTAL ABOUT WORDMARK
  ======================================= */

  wordmark: {
    start: "top 98%",

    end: "top 18%",

    travel: 125,

    duration: 1.3,

    ease: "power3.out",
  },

  /* =======================================
     EDITORIAL HEADLINE
  ======================================= */

  headline: {
    start: "top 98%",

    end: "top 62%",

    travel: 115,

    duration: 0.85,

    stagger: 0.095,

    ease: "power3.out",
  },

  /* =======================================
     SMALL SECTION LABEL
  ======================================= */

  label: {
    travel: 12,

    duration: 0.45,

    ease: "power2.out",
  },

  /* =======================================
     COMPANY PARAGRAPHS
  ======================================= */

  paragraph: {
    start: "top 99%",

    end: "top 72%",

    travel: 105,

    duration: 1,

    ease: "power2.out",
  },

  /* =======================================
     POLAROID FOUNDER PHOTOGRAPH
  ======================================= */

  founder: {
    start: "top 99%",

    end: "top 57%",

    travel: 65,

    mobileTravel: 40,

    duration: 1.3,

    ease: "power3.out",
  },

  /* =======================================
     FOUNDER INFORMATION

     Horizontal mask progressively
     uncovers the handwritten typography.
  ======================================= */

  details: {
    start: "top 97%",

    end: "top 77%",

    duration: 0.8,

    ease: "power2.out",
  },

  /* =======================================
     CLOSING EDITORIAL PHOTOGRAPH
  ======================================= */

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
} as const;

/* =========================================
   03 — ABOUT US MOTION HOOK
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

       Recalculate geometry after:

       - Existing kinetic intro
       - Font loading
       - Image loading
       - Browser history restoration

       Prevent duplicated refresh calls
       within the same animation frame.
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

       GSAP automatically restores
       animation-owned styles when a
       media condition changes.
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

           Leave all content visible.
           Do not create scroll animations.
        ================================= */

        if (conditions?.reducedMotion) {
          return;
        }

        const isMobile = Boolean(conditions?.mobile);

        const scrub = isMobile ? config.mobileScrub : config.scrub;

        /* =================================
           REQUIRED ANIMATION ELEMENTS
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

        const founderMask = section.querySelector<HTMLElement>(
          ".ape-about-founder-mask",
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

           The landing section continues
           upwards through native scrolling.

           Simultaneously, the new white
           section enters from underneath.

           ABOUT rises through its mask.

           No transform is applied to the
           existing landing-page element,
           protecting its fixed navbar.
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

           One coordinated timeline:

           1. Reveal small pink label.
           2. Reveal first headline line.
           3. Reveal remaining lines.
           4. Settle into final position.

           Every line has an independent
           overflow-hidden mask.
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

           Every paragraph reveals based on
           its own viewport position.

           Trigger the stationary outer mask
           rather than the moving paragraph.

           Reverse scrolling naturally
           restores the masked state.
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
           PHASE 04 — FOUNDER PHOTOGRAPH

           The Polaroid portrait emerges
           vertically from the lower area.

           Animate the outer portrait mask
           rather than the photograph itself.

           This preserves its original
           editorial rotation.
        ================================= */

        if (founder && founderMask) {
          gsap.fromTo(
            founderMask,

            {
              y: isMobile ? config.founder.mobileTravel : config.founder.travel,

              clipPath: MASKS.hiddenFromTop,
            },

            {
              y: 0,

              clipPath: MASKS.visible,

              duration: config.founder.duration,

              ease: config.founder.ease,

              force3D: true,

              scrollTrigger: {
                id: "ape-about-founder",

                trigger: founder,

                start: config.founder.start,

                end: config.founder.end,

                scrub,

                invalidateOnRefresh: true,
              },
            },
          );
        }

        /* =================================
           PHASE 05 — FOUNDER INFORMATION

           Reveal each information row
           independently.

           The horizontal clip creates
           a handwritten-style reveal.

           Reverse scrolling erases the
           reveal in the opposite direction.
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

          /* Reveal the row and its divider. */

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

          /* Reveal handwritten-style text. */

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
           PHASE 06 — FULL-WIDTH PHOTOGRAPH

           The lower photograph enters the
           viewport through natural scrolling.

           A synchronized vertical mask
           uncovers the photograph.

           Subtle internal image movement
           gives the reveal cinematic depth
           without becoming an exaggerated
           parallax effect.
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

          /* Vertical reveal. */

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

          /* Subtle photograph settling. */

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
       04 — PRELOADER SYNCHRONIZATION

       Existing application dispatches
       intro:complete when the homepage
       becomes fully interactive.
    ===================================== */

    window.addEventListener(
      "intro:complete",

      scheduleRefresh,
    );

    /* =====================================
       05 — FONT LOADING SYNCHRONIZATION

       Recalculate layout when the local
       typography has finished loading.
    ===================================== */

    if ("fonts" in document) {
      void document.fonts.ready.then(() => {
        scheduleRefresh();
      });
    }

    /* =====================================
       06 — IMAGE LOADING SYNCHRONIZATION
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
       07 — BROWSER HISTORY RESTORATION
    ===================================== */

    window.addEventListener(
      "pageshow",

      scheduleRefresh,
    );

    /* Initial measurement. */

    scheduleRefresh();

    /* =====================================
       08 — COMPLETE CLEANUP

       Prevent:

       - Duplicate ScrollTrigger instances
       - React HMR animation conflicts
       - Stale inline transforms
       - Accumulated event listeners

       Only About Us animations are reverted.
       Existing landing and contact page
       GSAP controllers remain untouched.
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
