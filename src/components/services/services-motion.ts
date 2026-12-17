import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useLayoutEffect } from "react";

import type { RefObject } from "react";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   SERVICES MOTION SYSTEM
   07 — SEQUENTIAL INK REVEAL
========================================= */

export const SERVICES_MOTION = {
  scrub: 0.55,

  mobileScrub: 0.35,

  wordmark: {
    start: "top 98%",
    end: "top 25%",
    travel: 115,
    duration: 1.4,
  },

  introduction: {
    start: "top 98%",
    end: "top 60%",
    travel: 110,
    duration: 0.8,
    stagger: 0.095,
  },

  service: {
    start: "top 98%",
    end: "top 30%",
    mobileEnd: "top 20%",
    duration: 1.8,
    travel: 115,
  },

  divider: {
    position: 0,
    duration: 0.55,
  },

  number: {
    position: 0.18,
    duration: 0.55,
  },

  heading: {
    position: 0.35,
    duration: 0.65,
    stagger: 0.095,
  },

  image: {
    position: 0.65,
    duration: 0.8,
    scale: 1.12,
  },

  details: {
    position: 1.05,
    duration: 0.525,
    stagger: 0.075,
  },
} as const;

/* =========================================
   CINEMATIC MASK CONFIGURATION
========================================= */

const MASKS = {
  visible: "inset(0% 0% 0% 0%)",

  hiddenFromRight: "inset(0% 100% 0% 0%)",
} as const;

/* =========================================
   MASTER SERVICES MOTION HOOK
========================================= */

export function useServicesMotion(sectionRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const config = SERVICES_MOTION;

    const media = gsap.matchMedia();

    let disposed = false;

    let refreshFrame = 0;

    /* =====================================
       SAFE SCROLLTRIGGER REFRESH
    ===================================== */

    const scheduleRefresh = () => {
      if (disposed) return;

      window.cancelAnimationFrame(refreshFrame);

      refreshFrame = window.requestAnimationFrame(() => {
        if (!disposed) {
          ScrollTrigger.refresh();
        }
      });
    };

    /* =====================================
       RESPONSIVE MOTION CONDITIONS
    ===================================== */

    media.add(
      {
        desktop: "(min-width: 601px)",

        mobile: "(max-width: 600px)",

        reducedMotion: "(prefers-reduced-motion: reduce)",
      },

      (context) => {
        const conditions = context.conditions;

        if (conditions?.reducedMotion) {
          return;
        }

        const isMobile = Boolean(conditions?.mobile);

        const scrub = isMobile ? config.mobileScrub : config.scrub;

        /* =================================
           PHASE 01
           MONUMENTAL WORDMARK ENTRY
        ================================= */

        const title = section.querySelector<HTMLElement>(".ape-services-title");

        const wordmark = section.querySelector<SVGSVGElement>(
          ".ape-services-wordmark",
        );

        if (title && wordmark) {
          gsap.fromTo(
            wordmark,

            {
              yPercent: config.wordmark.travel,
            },

            {
              yPercent: 0,

              duration: config.wordmark.duration,

              ease: "power3.out",

              force3D: true,

              scrollTrigger: {
                id: "ape-services-wordmark",

                trigger: title,

                start: config.wordmark.start,

                end: config.wordmark.end,

                scrub,

                invalidateOnRefresh: true,
              },
            },
          );
        }

        /* =================================
           PHASE 02
           INTRODUCTION INK REVEAL
        ================================= */

        const introduction = section.querySelector<HTMLElement>(
          ".ape-services-introduction",
        );

        if (introduction) {
          const introElements = Array.from(
            introduction.querySelectorAll<HTMLElement>(
              [
                ".ape-services-label",
                ".ape-services-intro-copy",
                ".ape-services-cta",
              ].join(","),
            ),
          );

          if (introElements.length) {
            gsap.fromTo(
              introElements,

              {
                yPercent: config.introduction.travel,
              },

              {
                yPercent: 0,

                duration: config.introduction.duration,

                stagger: config.introduction.stagger,

                ease: "power3.out",

                force3D: true,

                scrollTrigger: {
                  id: "ape-services-introduction",

                  trigger: introduction,

                  start: config.introduction.start,

                  end: config.introduction.end,

                  scrub,

                  invalidateOnRefresh: true,
                },
              },
            );
          }
        }

        /* =================================
           PHASE 03
           SEQUENTIAL INK REVEAL

           One master timeline per service.

           01 — Divider
           02 — Number
           03 — Typography
           04 — Photograph
           05 — Details
        ================================= */

        const rows = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-service-row"),
        );

        rows.forEach((row, index) => {
          const serviceNumber =
            row.querySelector<HTMLElement>(".ape-service-index");

          const headingLines = Array.from(
            row.querySelectorAll<HTMLElement>(".ape-service-heading-line"),
          );

          const imageMask = row.querySelector<HTMLElement>(
            ".ape-service-image-mask",
          );

          const image = row.querySelector<HTMLImageElement>(
            ".ape-service-image img",
          );

          const divider = row.querySelector<HTMLElement>(
            ".ape-service-divider",
          );

          const detailItems = Array.from(
            row.querySelectorAll<HTMLElement>(".ape-service-detail"),
          );

          /* ===============================
             INITIAL HIDDEN STATES

             Prevents premature visibility
             before the scroll reveal.
          =============================== */

          if (divider) {
            gsap.set(divider, {
              scaleX: 0,

              transformOrigin: "left center",
            });
          }

          if (serviceNumber) {
            gsap.set(serviceNumber, {
              yPercent: config.service.travel,
            });
          }

          if (headingLines.length) {
            gsap.set(headingLines, {
              yPercent: config.service.travel,
            });
          }

          if (imageMask) {
            gsap.set(imageMask, {
              clipPath: MASKS.hiddenFromRight,
            });
          }

          if (image) {
            gsap.set(image, {
              scale: config.image.scale,

              transformOrigin: "center center",
            });
          }

          if (detailItems.length) {
            gsap.set(detailItems, {
              yPercent: config.service.travel,
            });
          }

          /* ===============================
             MASTER SCROLL TIMELINE
          =============================== */

          const timeline = gsap.timeline({
            defaults: {
              ease: "power3.out",
            },

            scrollTrigger: {
              id: `ape-service-ink-${index + 1}`,

              trigger: row,

              start: config.service.start,

              end: isMobile ? config.service.mobileEnd : config.service.end,

              scrub,

              invalidateOnRefresh: true,

              markers: false,
            },
          });

          /* ===============================
             STAGE 01
             HORIZONTAL INK LINE

             0.00s — 0.55s
          =============================== */

          if (divider) {
            timeline.to(
              divider,

              {
                scaleX: 1,

                duration: config.divider.duration,

                ease: "power2.inOut",
              },

              config.divider.position,
            );
          }

          /* ===============================
             STAGE 02
             SERVICE NUMBER

             0.18s — 0.73s
          =============================== */

          if (serviceNumber) {
            timeline.to(
              serviceNumber,

              {
                yPercent: 0,

                duration: config.number.duration,

                ease: "power3.out",

                force3D: true,
              },

              config.number.position,
            );
          }

          /* ===============================
             STAGE 03
             MASKED TYPOGRAPHY

             0.35s — 1.095s
          =============================== */

          if (headingLines.length) {
            timeline.to(
              headingLines,

              {
                yPercent: 0,

                duration: config.heading.duration,

                stagger: config.heading.stagger,

                ease: "power3.out",

                force3D: true,
              },

              config.heading.position,
            );
          }

          /* ===============================
             STAGE 04
             PHOTOGRAPHIC INK WIPE

             0.65s — 1.45s
          =============================== */

          if (imageMask) {
            timeline.to(
              imageMask,

              {
                clipPath: MASKS.visible,

                duration: config.image.duration,

                ease: "power3.inOut",
              },

              config.image.position,
            );
          }

          if (image) {
            timeline.to(
              image,

              {
                scale: 1,

                duration: config.image.duration,

                ease: "power2.out",

                force3D: true,
              },

              config.image.position,
            );
          }

          /* ===============================
             STAGE 05
             SEQUENTIAL SERVICE DETAILS

             1.05s — 1.80s
          =============================== */

          if (detailItems.length) {
            timeline.to(
              detailItems,

              {
                yPercent: 0,

                duration: config.details.duration,

                stagger: config.details.stagger,

                ease: "power3.out",

                force3D: true,
              },

              config.details.position,
            );
          }
        });
      },

      section,
    );

    /* =====================================
       PRELOADER SYNCHRONISATION
    ===================================== */

    window.addEventListener("intro:complete", scheduleRefresh);

    /* =====================================
       FONT LOADING SYNCHRONISATION
    ===================================== */

    if ("fonts" in document) {
      void document.fonts.ready.then(() => {
        scheduleRefresh();
      });
    }

    /* =====================================
       PHOTOGRAPH LOADING SYNCHRONISATION
    ===================================== */

    const images = Array.from(
      section.querySelectorAll<HTMLImageElement>("img"),
    );

    images.forEach((image) => {
      image.addEventListener("load", scheduleRefresh);

      image.addEventListener("error", scheduleRefresh);
    });

    /* =====================================
       PAGE RESTORATION
    ===================================== */

    window.addEventListener("pageshow", scheduleRefresh);

    scheduleRefresh();

    /* =====================================
       COMPLETE MOTION CLEANUP
    ===================================== */

    return () => {
      disposed = true;

      window.cancelAnimationFrame(refreshFrame);

      window.removeEventListener("intro:complete", scheduleRefresh);

      window.removeEventListener("pageshow", scheduleRefresh);

      images.forEach((image) => {
        image.removeEventListener("load", scheduleRefresh);

        image.removeEventListener("error", scheduleRefresh);
      });

      media.revert();
    };
  }, [sectionRef]);
}
