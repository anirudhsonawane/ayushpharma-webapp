import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useLayoutEffect } from "react";

import type { RefObject } from "react";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING
   SERVICES — EDITORIAL MOTION CONTROLLER
========================================= */

export const SERVICES_MOTION = {
  scrub: 0.55,

  mobileScrub: 0.35,

  wordmark: {
    start: "top 98%",
    end: "top 20%",
    travel: 120,
    duration: 1.3,
  },

  introduction: {
    start: "top 98%",
    end: "top 65%",
    travel: 110,
    duration: 0.8,
    stagger: 0.095,
  },

  service: {
    start: "top 98%",
    end: "top 40%",
    mobileEnd: "top 32%",
    travel: 115,
    duration: 0.9,
    stagger: 0.095,
  },

  image: {
    scale: 1.12,
    duration: 1.2,
  },

  divider: {
    duration: 0.65,
  },

  details: {
    start: "top 98%",
    end: "top 72%",
    travel: 110,
    duration: 0.7,
    stagger: 0.075,
  },
} as const;

const MASKS = {
  visible: "inset(0% 0% 0% 0%)",

  hiddenFromBottom: "inset(0% 0% 100% 0%)",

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
           MONUMENTAL SERVICES WORDMARK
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
           INTRODUCTION REVEAL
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
           INDIVIDUAL SERVICE ROWS
        ================================= */

        const rows = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-service-row"),
        );

        rows.forEach((row, index) => {
          const serviceNumber =
            row.querySelector<HTMLElement>(".ape-service-index");

          const header = row.querySelector<HTMLElement>(".ape-service-header");

          const headingLines = Array.from(
            row.querySelectorAll<HTMLElement>(".ape-service-heading-line"),
          );

          const image = row.querySelector<HTMLImageElement>(
            ".ape-service-image img",
          );

          const imageMask = row.querySelector<HTMLElement>(
            ".ape-service-image-mask",
          );

          const divider = row.querySelector<HTMLElement>(
            ".ape-service-divider",
          );

          const details = row.querySelector<HTMLElement>(
            ".ape-service-details",
          );

          const detailItems = Array.from(
            row.querySelectorAll<HTMLElement>(".ape-service-detail"),
          );

          /* ===============================
             ROW MASTER TIMELINE
          =============================== */

          const timeline = gsap.timeline({
            scrollTrigger: {
              id: `ape-service-row-${index + 1}`,

              trigger: header ?? row,

              start: config.service.start,

              end: isMobile ? config.service.mobileEnd : config.service.end,

              scrub,

              invalidateOnRefresh: true,
            },
          });

          /* ===============================
             SERVICE NUMBER
          =============================== */

          if (serviceNumber) {
            timeline.fromTo(
              serviceNumber,

              {
                yPercent: config.service.travel,
              },

              {
                yPercent: 0,

                duration: config.service.duration,

                ease: "power3.out",

                force3D: true,
              },

              0,
            );
          }

          /* ===============================
             MASKED HEADING LINES
          =============================== */

          if (headingLines.length) {
            timeline.fromTo(
              headingLines,

              {
                yPercent: config.service.travel,
              },

              {
                yPercent: 0,

                duration: config.service.duration,

                stagger: config.service.stagger,

                ease: "power3.out",

                force3D: true,
              },

              0.05,
            );
          }

          /* ===============================
             CINEMATIC PHOTOGRAPH REVEAL
          =============================== */

          if (imageMask && image) {
            timeline.fromTo(
              imageMask,

              {
                clipPath: MASKS.hiddenFromBottom,
              },

              {
                clipPath: MASKS.visible,

                duration: config.image.duration,

                ease: "power3.out",
              },

              0.08,
            );

            timeline.fromTo(
              image,

              {
                scale: config.image.scale,
              },

              {
                scale: 1,

                duration: config.image.duration,

                ease: "power2.out",

                force3D: true,
              },

              0.08,
            );
          }

          /* ===============================
             HORIZONTAL DIVIDER REVEAL
          =============================== */

          if (divider) {
            gsap.fromTo(
              divider,

              {
                scaleX: 0,
              },

              {
                scaleX: 1,

                duration: config.divider.duration,

                ease: "power2.out",

                scrollTrigger: {
                  id: `ape-service-divider-${index + 1}`,

                  trigger: divider,

                  start: "top 98%",

                  end: "top 78%",

                  scrub,

                  invalidateOnRefresh: true,
                },
              },
            );
          }

          /* ===============================
             STAGGERED SERVICE DETAILS
          =============================== */

          if (details && detailItems.length) {
            gsap.fromTo(
              detailItems,

              {
                yPercent: config.details.travel,
              },

              {
                yPercent: 0,

                duration: config.details.duration,

                stagger: config.details.stagger,

                ease: "power3.out",

                force3D: true,

                scrollTrigger: {
                  id: `ape-service-details-${index + 1}`,

                  trigger: details,

                  start: config.details.start,

                  end: config.details.end,

                  scrub,

                  invalidateOnRefresh: true,
                },
              },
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

    window.addEventListener("pageshow", scheduleRefresh);

    scheduleRefresh();

    /* =====================================
       COMPLETE ANIMATION CLEANUP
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
