import { useLayoutEffect } from "react";

import type { RefObject } from "react";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   AWSMD MOTION SYSTEM

   01 — Masked Typography Reveal
   02 — Infinite Velocity Marquee
   03 — Chromatic Ink Reveal
========================================= */

export const CLIENTS_MOTION = {
  marquee: {
    /* Normal automatic speed — pixels/second */

    idleSpeed: 34,

    /* Scroll velocity multiplier */

    scrollInfluence: 0.65,

    /* Prevent excessive movement */

    maximumSpeed: 900,

    /* Velocity interpolation */

    damping: 10,

    /* Scroll inactivity threshold — seconds */

    scrollHold: 0.14,

    /* Velocity decay */

    scrollDecay: 4.5,
  },

  heading: {
    duration: 0.85,

    stagger: 0.085,

    travel: 105,

    ease: "power3.out",
  },

  ink: {
    duration: 0.9,

    stagger: 0.055,

    start: "0%",

    end: "114%",
  },

  cta: {
    duration: 0.65,

    travel: 110,
  },
} as const;

/* =========================================
   INFINITE POSITION WRAPPING
========================================= */

function wrapPosition(
  position: number,

  width: number,
) {
  if (width <= 0) {
    return 0;
  }

  return ((position % width) + width) % width;
}

/* =========================================
   MAIN MOTION HOOK
========================================= */

export function useTrustedClientsMotion(
  sectionRef: RefObject<HTMLElement | null>,

  pausedRef: RefObject<boolean>,
) {
  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const config = CLIENTS_MOTION;

    const media = gsap.matchMedia();

    let disposed = false;

    let refreshFrame = 0;

    /* =====================================
       SAFE SCROLLTRIGGER REFRESH
    ===================================== */

    const refresh = () => {
      if (disposed) return;

      window.cancelAnimationFrame(refreshFrame);

      refreshFrame = window.requestAnimationFrame(() => {
        if (!disposed) {
          ScrollTrigger.refresh();
        }
      });
    };

    /* =====================================
       REDUCED MOTION SUPPORT
    ===================================== */

    media.add(
      "(prefers-reduced-motion: no-preference)",

      () => {
        /* =================================
           DOM REFERENCES
        ================================= */

        const header = section.querySelector<HTMLElement>(
          ".ape-clients-header",
        );

        const eyebrow = section.querySelector<HTMLElement>(
          ".ape-clients-eyebrow",
        );

        const titleLines = section.querySelectorAll<HTMLElement>(
          ".ape-clients-title-line",
        );

        const label = section.querySelector<HTMLElement>(".ape-clients-label");

        const viewport = section.querySelector<HTMLElement>(
          ".ape-clients-viewport",
        );

        const track = section.querySelector<HTMLElement>(".ape-clients-track");

        const group = section.querySelector<HTMLElement>(
          '.ape-clients-group[data-loop-copy="0"]',
        );

        const bottom = section.querySelector<HTMLElement>(
          ".ape-clients-bottom",
        );

        const inkLines = section.querySelectorAll<HTMLElement>(
          ".ape-clients-ink-line",
        );

        const cta = section.querySelector<HTMLElement>(".ape-clients-cta");

        /* =================================
           PHASE 01 — HEADLINE REVEAL
        ================================= */

        if (header && titleLines.length) {
          const headingTimeline = gsap.timeline({
            scrollTrigger: {
              id: "ape-clients-heading",

              trigger: header,

              start: "top 88%",

              toggleActions: "play none none reverse",

              invalidateOnRefresh: true,
            },
          });

          /* Small editorial label */

          if (eyebrow) {
            headingTimeline.fromTo(
              eyebrow,

              {
                opacity: 0,

                filter: "blur(4px)",

                y: 8,
              },

              {
                opacity: 1,

                filter: "blur(0px)",

                y: 0,

                duration: 0.5,

                ease: "power2.out",
              },

              0,
            );
          }

          /* Staggered masked headline */

          headingTimeline.fromTo(
            titleLines,

            {
              yPercent: config.heading.travel,

              opacity: 0,
            },

            {
              yPercent: 0,

              opacity: 1,

              duration: config.heading.duration,

              stagger: config.heading.stagger,

              ease: config.heading.ease,

              force3D: true,
            },

            0.08,
          );

          /* Client caption */

          if (label) {
            headingTimeline.fromTo(
              label,

              {
                opacity: 0,

                y: 7,
              },

              {
                opacity: 1,

                y: 0,

                duration: 0.45,

                ease: "power2.out",
              },

              0.55,
            );
          }
        }

        /* =================================
           PHASE 02 — CHROMATIC INK REVEAL

           This is time-based, not scrubbed.

           Once triggered, the ink reveal
           continues even if scrolling stops.
        ================================= */

        if (bottom && inkLines.length) {
          const inkTimeline = gsap.timeline({
            scrollTrigger: {
              id: "ape-clients-ink",

              trigger: bottom,

              start: "top 92%",

              toggleActions: "play none none reverse",

              invalidateOnRefresh: true,
            },
          });

          inkTimeline.fromTo(
            inkLines,

            {
              "--ink-progress": config.ink.start,
            },

            {
              "--ink-progress": config.ink.end,

              duration: config.ink.duration,

              stagger: config.ink.stagger,

              ease: "none",
            },

            0,
          );

          /* CTA enters after the ink reveal */

          if (cta) {
            inkTimeline.fromTo(
              cta,

              {
                yPercent: config.cta.travel,

                opacity: 0,
              },

              {
                yPercent: 0,

                opacity: 1,

                duration: config.cta.duration,

                ease: "power3.out",
              },

              0.55,
            );
          }
        }

        /* =================================
           PHASE 03 — INFINITE LOGO MARQUEE
        ================================= */

        if (!viewport || !track || !group) {
          return;
        }

        let groupWidth = 0;

        let position = 0;

        let velocity: number = config.marquee.idleSpeed;

        let scrollVelocity = 0;

        let lastScrollPosition = window.scrollY;

        let lastScrollTime = Number.NEGATIVE_INFINITY;

        /* =================================
           FAST TRANSFORM SETTER

           Avoid creating a new GSAP tween
           on every animation frame.
        ================================= */

        const setTrackX = gsap.quickSetter(
          track,

          "x",

          "px",
        );

        /* =================================
           MEASURE THE ACTUAL LOOP WIDTH
        ================================= */

        const measure = () => {
          const nextWidth = group.getBoundingClientRect().width;

          if (nextWidth <= 0) {
            return;
          }

          if (groupWidth > 0 && nextWidth !== groupWidth) {
            position = (position / groupWidth) * nextWidth;
          }

          groupWidth = nextWidth;

          position = wrapPosition(
            position,

            groupWidth,
          );

          setTrackX(-position);
        };

        measure();

        /* =================================
           VIEWPORT VISIBILITY CONTROLLER

           Stops unnecessary animation
           when the logos are offscreen.
        ================================= */

        const visibility = ScrollTrigger.create({
          id: "ape-clients-visibility",

          trigger: viewport,

          start: "top bottom",

          end: "bottom top",

          onRefresh: measure,

          invalidateOnRefresh: true,
        });

        /* =================================
           RESPONSIVE WIDTH OBSERVER
        ================================= */

        const observer = new ResizeObserver(measure);

        observer.observe(group);

        observer.observe(viewport);

        /* =================================
           FRAME-INDEPENDENT MARQUEE ENGINE
        ================================= */

        const tick = (
          time: number,

          deltaTime: number,
        ) => {
          const dt = Math.min(
            Math.max(deltaTime / 1000, 0),

            0.05,
          );

          if (dt <= 0) return;

          /* Read actual vertical scroll */

          const currentScroll = window.scrollY;

          const scrollDelta = currentScroll - lastScrollPosition;

          lastScrollPosition = currentScroll;

          /* Pause rendering offscreen */

          if (
            !visibility.isActive ||
            groupWidth <= 0 ||
            document.hidden ||
            document.documentElement.classList.contains("is-loading")
          ) {
            scrollVelocity = 0;

            velocity = pausedRef.current ? 0 : config.marquee.idleSpeed;

            lastScrollTime = Number.NEGATIVE_INFINITY;

            return;
          }

          /* ===============================
             CALCULATE USER SCROLL VELOCITY

             Positive = downward scroll.
             Negative = upward scroll.
          =============================== */

          if (Math.abs(scrollDelta) > 0.1) {
            lastScrollTime = time;

            scrollVelocity = gsap.utils.clamp(
              -config.marquee.maximumSpeed,

              config.marquee.maximumSpeed,

              (scrollDelta / dt) * config.marquee.scrollInfluence,
            );
          } else {
            /* Decay residual scroll momentum */

            scrollVelocity *= Math.exp(-config.marquee.scrollDecay * dt);
          }

          const isScrolling = time - lastScrollTime < config.marquee.scrollHold;

          /* ===============================
             CHOOSE TARGET VELOCITY

             While scrolling:
               Follow the user's direction.

             While stationary:
               Resume continuous rotation.
          =============================== */

          const targetVelocity = isScrolling
            ? scrollVelocity
            : pausedRef.current
              ? 0
              : config.marquee.idleSpeed;

          /* ===============================
             EXPONENTIAL VELOCITY BLENDING

             Smooth changes without
             interrupting the loop.
          =============================== */

          const blend = 1 - Math.exp(-config.marquee.damping * dt);

          velocity += (targetVelocity - velocity) * blend;

          /* ===============================
             SEAMLESS POSITION WRAPPING

             Supports both directions.
             No visible reset or blank gap.
          =============================== */

          position = wrapPosition(
            position + velocity * dt,

            groupWidth,
          );

          setTrackX(-position);
        };

        /* =================================
           START CONTINUOUS ANIMATION
        ================================= */

        gsap.ticker.add(tick);

        /* =================================
           CLEANUP
        ================================= */

        return () => {
          gsap.ticker.remove(tick);

          observer.disconnect();

          visibility.kill();

          gsap.set(track, {
            clearProps: "transform",
          });
        };
      },
    );

    /* =====================================
       PRELOADER & FONT SYNCHRONIZATION
    ===================================== */

    window.addEventListener(
      "intro:complete",

      refresh,
    );

    document.fonts.ready.then(refresh).catch(() => {});

    refresh();

    /* =====================================
       COMPONENT CLEANUP
    ===================================== */

    return () => {
      disposed = true;

      window.cancelAnimationFrame(refreshFrame);

      window.removeEventListener(
        "intro:complete",

        refresh,
      );

      media.revert();
    };
  }, [sectionRef, pausedRef]);
}
