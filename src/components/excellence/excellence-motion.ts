import { useLayoutEffect } from "react";

import type { RefObject } from "react";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   AWSMD REFERENCE MOTION

   01 — Optical Blur Reveal
   02 — Masked Typography Reveal
   03 — Chromatic Ink Reveal
   04 — Independent Mechanical Odometer

   IMPORTANT:
   No scroll scrubbing.
========================================= */

export const EXCELLENCE_MOTION = {
  colors: {
    ink: "#0b5497",
    muted: "#929292",
  },

  trigger: {
    headerDesktop: "top 92%",
    headerMobile: "top 94%",

    statisticsDesktop: "top 98%",
    statisticsMobile: "top 96%",
  },

  eyebrow: {
    duration: 0.4,
    stagger: 0.045,
    blur: 6,
  },

  headline: {
    travel: 110,
    duration: 0.58,
    wordStagger: 0.025,
    lineStagger: 0.135,
    ease: "power3.out",
  },

  chromaticInk: {
    revealDuration: 0.16,
    settleDuration: 0.38,
    stagger: 0.035,
    colorDelay: 0.16,
  },

  statistics: {
    duration: 1.45,
    columnStagger: 0.045,
    digitStagger: 0.065,
    ease: "power2.out",
  },

  divider: {
    duration: 0.65,
    ease: "power2.inOut",
  },
} as const;

/* =========================================
   MASTER MOTION HOOK
========================================= */

export function useExcellenceMotion(sectionRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const config = EXCELLENCE_MOTION;

    const media = gsap.matchMedia();

    let disposed = false;
    let refreshFrame = 0;

    /* =====================================
       SCROLLTRIGGER REFRESH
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
        desktop: "(min-width: 768px)",

        mobile: "(max-width: 767px)",

        reducedMotion: "(prefers-reduced-motion: reduce)",
      },

      (context) => {
        if (context.conditions?.reducedMotion) {
          return;
        }

        const isMobile = Boolean(context.conditions?.mobile);

        /* =================================
           DOM REFERENCES
        ================================= */

        const header = section.querySelector<HTMLElement>(
          ".ape-excellence-header",
        );

        const eyebrowWords = Array.from(
          section.querySelectorAll<HTMLElement>(
            ".ape-excellence-eyebrow .ape-excellence-word",
          ),
        );

        const headlineLines = Array.from(
          section.querySelectorAll<HTMLElement>(
            ".ape-excellence-headline-line",
          ),
        );

        const headlineWords = Array.from(
          section.querySelectorAll<HTMLElement>(
            ".ape-excellence-headline .ape-excellence-word",
          ),
        );

        const descriptionWords = Array.from(
          section.querySelectorAll<HTMLElement>(
            ".ape-excellence-description .ape-excellence-word",
          ),
        );

        const discover = section.querySelector<HTMLElement>(
          ".ape-excellence-discover",
        );

        const statistics = section.querySelector<HTMLElement>(
          ".ape-excellence-statistics",
        );

        const statisticGroups = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-excellence-stat"),
        );

        const desktopLabelWords = Array.from(
          section.querySelectorAll<HTMLElement>(
            ".ape-excellence-stat-label .ape-excellence-word",
          ),
        );

        const mobileLabelWords = Array.from(
          section.querySelectorAll<HTMLElement>(
            ".ape-excellence-mobile-label .ape-excellence-word",
          ),
        );

        const labelWords = isMobile ? mobileLabelWords : desktopLabelWords;

        const statisticCopyWords = Array.from(
          section.querySelectorAll<HTMLElement>(
            ".ape-excellence-stat-copy .ape-excellence-word",
          ),
        );

        const digitTracks = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-excellence-digit-track"),
        );

        const numberVisuals = Array.from(
          section.querySelectorAll<HTMLElement>(
            ".ape-excellence-number-visual",
          ),
        );

        const symbols = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-excellence-symbol"),
        );

        const topDivider = section.querySelector<HTMLElement>(
          ".ape-excellence-divider-top",
        );

        const bottomDivider = section.querySelector<HTMLElement>(
          ".ape-excellence-divider-bottom",
        );

        /* =================================
           INITIAL HIDDEN STATES
        ================================= */

        gsap.set(eyebrowWords, {
          opacity: 0,
          filter: `blur(${config.eyebrow.blur}px)`,
          y: 3,
        });

        gsap.set(headlineWords, {
          yPercent: config.headline.travel,
          opacity: 0,
          force3D: true,
        });

        gsap.set(descriptionWords, {
          opacity: 0,
          color: config.colors.ink,
        });

        gsap.set(labelWords, {
          opacity: 0,
          filter: "blur(5px)",
          y: 3,
        });

        gsap.set(statisticCopyWords, {
          opacity: 0,
          filter: "blur(4px)",
          y: 3,
        });

        gsap.set(numberVisuals, {
          opacity: 0,
        });

        /*
         * Reset each numerical track.
         *
         * Explicit y and yPercent values
         * override the CSS fallback position.
         */

        gsap.set(digitTracks, {
          y: 0,
          yPercent: 0,
          force3D: true,
        });

        gsap.set(symbols, {
          opacity: 0,
        });

        if (discover) {
          gsap.set(discover, {
            yPercent: 105,
            opacity: 0,
          });
        }

        if (topDivider) {
          gsap.set(topDivider, {
            scaleX: 0,
            transformOrigin: "left center",
          });
        }

        if (bottomDivider) {
          gsap.set(bottomDivider, {
            scaleX: 0,
            transformOrigin: "left center",
          });
        }

        /* =================================
           PHASE 01 — HEADER TIMELINE

           Automatically plays when the
           section enters the viewport.
        ================================= */

        if (header) {
          const headerTimeline = gsap.timeline({
            paused: true,
          });

          /* =============================
             OPTICAL EYEBROW REVEAL
          ============================= */

          if (eyebrowWords.length) {
            headerTimeline.to(
              eyebrowWords,
              {
                opacity: 1,
                filter: "blur(0px)",
                y: 0,

                duration: config.eyebrow.duration,

                stagger: config.eyebrow.stagger,

                ease: "power2.out",
              },
              0,
            );
          }

          /* =============================
             HEADLINE — MASKED WORD REVEAL

             Individual words are animated.

             A small delay separates each
             visual line, reproducing the
             reference's flowing rhythm.
          ============================= */

          headlineLines.forEach((line, lineIndex) => {
            const words = Array.from(
              line.querySelectorAll<HTMLElement>(".ape-excellence-word"),
            );

            if (!words.length) return;

            headerTimeline.to(
              words,
              {
                yPercent: 0,
                opacity: 1,

                duration: config.headline.duration,

                stagger: config.headline.wordStagger,

                ease: config.headline.ease,

                force3D: true,
              },
              0.06 + lineIndex * config.headline.lineStagger,
            );
          });

          /* =============================
             CHROMATIC INK REVEAL

             Each word first appears in
             Venice Blue and then settles
             into the final muted grey.

             The colour front moves through
             the paragraph word by word.
          ============================= */

          if (descriptionWords.length) {
            headerTimeline.to(
              descriptionWords,
              {
                opacity: 1,

                color: config.colors.ink,

                duration: config.chromaticInk.revealDuration,

                stagger: config.chromaticInk.stagger,

                ease: "power1.out",
              },
              0.25,
            );

            headerTimeline.to(
              descriptionWords,
              {
                color: config.colors.muted,

                duration: config.chromaticInk.settleDuration,

                stagger: config.chromaticInk.stagger,

                ease: "power1.out",
              },
              0.25 + config.chromaticInk.colorDelay,
            );
          }

          /* =============================
             DISCOVER BUTTON
          ============================= */

          if (discover) {
            headerTimeline.to(
              discover,
              {
                yPercent: 0,
                opacity: 1,

                duration: 0.45,

                ease: "power3.out",
              },
              0.18,
            );
          }

          /* =============================
             VIEWPORT TRIGGER

             Animation continues after
             the user stops scrolling.
          ============================= */

          ScrollTrigger.create({
            id: "ape-excellence-header",

            trigger: header,

            start: isMobile
              ? config.trigger.headerMobile
              : config.trigger.headerDesktop,

            end: "bottom top",

            animation: headerTimeline,

            toggleActions: "play none play reset",

            invalidateOnRefresh: true,
          });
        }

        /* =================================
           PHASE 02 — STATISTICS TIMELINE
        ================================= */

        if (statistics) {
          const statisticsTimeline = gsap.timeline({
            paused: true,
          });

          /* =============================
             NUMBERS FIRST BECOME VISIBLE
          ============================= */

          statisticsTimeline.to(
            numberVisuals,
            {
              opacity: 1,

              duration: 0.16,

              stagger: 0.035,

              ease: "power1.out",
            },
            0,
          );

          /* =============================
             LABELS — OPTICAL BLUR REVEAL
          ============================= */

          if (labelWords.length) {
            statisticsTimeline.to(
              labelWords,
              {
                opacity: 1,

                filter: "blur(0px)",

                y: 0,

                duration: 0.45,

                stagger: 0.018,

                ease: "power2.out",
              },
              0.05,
            );
          }

          /* =============================
             UPPER HORIZONTAL DIVIDER
          ============================= */

          if (topDivider) {
            statisticsTimeline.to(
              topDivider,
              {
                scaleX: 1,

                duration: config.divider.duration,

                ease: config.divider.ease,
              },
              0.05,
            );
          }

          /* =============================
             INDEPENDENT MECHANICAL ODOMETER

             Every digit has its own
             duration, delay and track.

             All tracks settle on their
             correct final value.
          ============================= */

          statisticGroups.forEach((group, groupIndex) => {
            const tracks = Array.from(
              group.querySelectorAll<HTMLElement>(
                ".ape-excellence-digit-track",
              ),
            );

            tracks.forEach((track, digitIndex) => {
              const frameCount = track.children.length;

              if (frameCount < 2) return;

              const finalPosition = -((frameCount - 1) / frameCount) * 100;

              const startTime =
                0.06 +
                groupIndex * config.statistics.columnStagger +
                digitIndex * config.statistics.digitStagger;

              const duration = config.statistics.duration + digitIndex * 0.045;

              statisticsTimeline.to(
                track,
                {
                  y: 0,

                  yPercent: finalPosition,

                  duration,

                  ease: config.statistics.ease,

                  force3D: true,
                },
                startTime,
              );
            });
          });

          /* =============================
             NUMERICAL SYMBOLS

             Keep the + symbol stable
             while the digits are rolling.
          ============================= */

          if (symbols.length) {
            statisticsTimeline.to(
              symbols,
              {
                opacity: 1,

                duration: 0.2,

                ease: "power1.out",
              },
              0.08,
            );
          }

          /* =============================
             SUPPORTING COPY
          ============================= */

          if (statisticCopyWords.length) {
            statisticsTimeline.to(
              statisticCopyWords,
              {
                opacity: 1,

                filter: "blur(0px)",

                y: 0,

                duration: 0.45,

                stagger: 0.025,

                ease: "power2.out",
              },
              0.2,
            );
          }

          /* =============================
             LOWER HORIZONTAL DIVIDER
          ============================= */

          if (bottomDivider) {
            statisticsTimeline.to(
              bottomDivider,
              {
                scaleX: 1,

                duration: config.divider.duration,

                ease: config.divider.ease,
              },
              0.3,
            );
          }

          /* =============================
             STATISTICS VIEWPORT TRIGGER

             No scrub.
             No scroll pinning.
          ============================= */

          ScrollTrigger.create({
            id: "ape-excellence-statistics",

            trigger: statistics,

            start: isMobile
              ? config.trigger.statisticsMobile
              : config.trigger.statisticsDesktop,

            end: "bottom top",

            animation: statisticsTimeline,

            toggleActions: "play none play reset",

            invalidateOnRefresh: true,
          });
        }
      },
    );

    /* =====================================
       PRELOADER INTEGRATION
    ===================================== */

    window.addEventListener("intro:complete", scheduleRefresh);

    window.addEventListener("pageshow", scheduleRefresh);

    /* =====================================
       FONT LOADING
    ===================================== */

    if ("fonts" in document) {
      document.fonts.ready.then(scheduleRefresh).catch(() => {
        // Preserve the existing layout.
      });
    }

    scheduleRefresh();

    /* =====================================
       COMPLETE CLEANUP
    ===================================== */

    return () => {
      disposed = true;

      window.cancelAnimationFrame(refreshFrame);

      window.removeEventListener("intro:complete", scheduleRefresh);

      window.removeEventListener("pageshow", scheduleRefresh);

      media.revert();
    };
  }, [sectionRef]);
}
