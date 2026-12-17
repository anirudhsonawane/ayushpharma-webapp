import { useLayoutEffect } from "react";
import type { RefObject } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   MOTION CONFIGURATION
========================================= */

export const CLIENTS_MOTION = {
  headerTravel: 36,
  bottomTravel: 22,

  headerScrub: 0.45,
  trackScrub: 0.5,
  bottomScrub: 0.35,
} as const;

/* =========================================
   EDITORIAL CLIENT MOTION
========================================= */

export function useTrustedClientsMotion(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const section = ref.current;

    if (!section) return;

    const config = CLIENTS_MOTION;
    const media = gsap.matchMedia();

    let frame = 0;
    let disposed = false;

    /* SAFE REFRESH */

    const refresh = () => {
      if (disposed) return;

      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        if (!disposed) {
          ScrollTrigger.refresh();
        }
      });
    };

    /* RESPONSIVE MOTION */

    media.add(
      {
        desktop: "(min-width: 900px) and (pointer: fine)",

        mobile: "(max-width: 899px), (pointer: coarse)",

        reduced: "(prefers-reduced-motion: reduce)",
      },

      (context) => {
        if (context.conditions?.reduced) {
          return;
        }

        const header = section.querySelector<HTMLElement>(
          ".ape-clients-header",
        );

        const viewport = section.querySelector<HTMLElement>(
          ".ape-clients-viewport",
        );

        const track = section.querySelector<HTMLElement>(".ape-clients-track");

        const bottom = section.querySelector<HTMLElement>(
          ".ape-clients-bottom",
        );

        /* =================================
           PHASE 01 — EDITORIAL ENTRY
        ================================= */

        if (header) {
          gsap.fromTo(
            header,
            {
              y: config.headerTravel,
            },
            {
              y: 0,

              ease: "none",

              scrollTrigger: {
                id: "ape-clients-header",

                trigger: header,

                start: "top 100%",

                end: "top 35%",

                scrub: config.headerScrub,

                invalidateOnRefresh: true,
              },
            },
          );
        }

        /* =================================
           PHASE 02 — LOGO TRACK
           REVERSIBLE HORIZONTAL MOVEMENT
        ================================= */

        if (viewport && track && context.conditions?.desktop) {
          gsap.fromTo(
            track,
            {
              x: 0,
            },
            {
              x: () => -Math.max(0, track.scrollWidth - viewport.clientWidth),

              ease: "none",

              force3D: true,

              scrollTrigger: {
                id: "ape-clients-track",

                trigger: section,

                start: "top 90%",

                end: "bottom 35%",

                scrub: config.trackScrub,

                invalidateOnRefresh: true,
              },
            },
          );
        }

        /* =================================
           PHASE 03 — SUPPORTING COPY
        ================================= */

        if (bottom) {
          gsap.fromTo(
            bottom,
            {
              y: config.bottomTravel,
              opacity: 0.55,
            },
            {
              y: 0,

              opacity: 1,

              ease: "none",

              scrollTrigger: {
                id: "ape-clients-bottom",

                trigger: bottom,

                start: "top 100%",

                end: "top 72%",

                scrub: config.bottomScrub,

                invalidateOnRefresh: true,
              },
            },
          );
        }
      },
    );

    /* PRELOADER SYNCHRONIZATION */

    window.addEventListener("intro:complete", refresh);

    document.fonts.ready.then(refresh).catch(() => {});

    refresh();

    /* CLEANUP */

    return () => {
      disposed = true;

      cancelAnimationFrame(frame);

      window.removeEventListener("intro:complete", refresh);

      media.revert();
    };
  }, [ref]);
}
