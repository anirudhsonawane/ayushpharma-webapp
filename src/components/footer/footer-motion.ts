import { useLayoutEffect } from "react";

import type { RefObject } from "react";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   AWSMD 3D — CHROMATIC SCROLL REVEAL

   One continuous gradient canvas.

   Red
   Burgundy
   Violet
   Electric Blue
   Midnight Navy

   Native scroll.
   No pinning.
   No content translation.
   Fully reversible.
========================================= */

export const FOOTER_MOTION = {
  scrub: 0.25,

  start: "top bottom",

  end: "bottom bottom",

  ease: "none",

  colors: {
    red: {
      "--horizon-light": "#f5e3e1",
      "--horizon-soft": "#dfb5b2",
      "--horizon-middle": "#b7656d",
      "--horizon-primary": "#923b50",
      "--horizon-deep": "#581f38",
      "--horizon-dark": "#260d20",
      "--horizon-night": "#090510",
    },

    burgundy: {
      "--horizon-light": "#f1e4e9",
      "--horizon-soft": "#d6afc4",
      "--horizon-middle": "#ab6490",
      "--horizon-primary": "#78366d",
      "--horizon-deep": "#451c50",
      "--horizon-dark": "#200c2e",
      "--horizon-night": "#090510",
    },

    violet: {
      "--horizon-light": "#eeebf8",
      "--horizon-soft": "#c6b9e3",
      "--horizon-middle": "#8c70c2",
      "--horizon-primary": "#55359d",
      "--horizon-deep": "#2b1a65",
      "--horizon-dark": "#100b30",
      "--horizon-night": "#060514",
    },

    blue: {
      "--horizon-light": "#e9f5fc",
      "--horizon-soft": "#b3d6ef",
      "--horizon-middle": "#568fcf",
      "--horizon-primary": "#194bb5",
      "--horizon-deep": "#102b7c",
      "--horizon-dark": "#08143d",
      "--horizon-night": "#040718",
    },

    settled: {
      "--horizon-light": "#edf8ff",
      "--horizon-soft": "#bbddf3",
      "--horizon-middle": "#568ed1",
      "--horizon-primary": "#1748b1",
      "--horizon-deep": "#102878",
      "--horizon-dark": "#080f32",
      "--horizon-night": "#030510",
    },
  },
} as const;

/* =========================================
   MAIN FOOTER MOTION HOOK
========================================= */

export function useFooterMotion(footerRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const footer = footerRef.current;

    if (!footer) return;

    const gradient = footer.querySelector<HTMLElement>(".aurora-gradient");

    if (!gradient) return;

    const config = FOOTER_MOTION;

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
      "(prefers-reduced-motion: reduce)",

      () => {
        gsap.set(gradient, config.colors.settled);
      },
    );

    /* =====================================
       CHROMATIC SCROLL EXPERIENCE
    ===================================== */

    media.add(
      "(prefers-reduced-motion: no-preference)",

      () => {
        /* =================================
           INITIAL RED HORIZON

           Every colour stop belongs to
           the same full-height gradient.
        ================================= */

        gsap.set(gradient, config.colors.red);

        /* =================================
           MASTER SCROLL TIMELINE

           Starts when the footer enters
           the bottom of the viewport.

           Finishes when its bottom
           reaches the viewport bottom.
        ================================= */

        const timeline = gsap.timeline({
          defaults: {
            ease: config.ease,
          },

          scrollTrigger: {
            id: "ape-footer-chromatic-reveal",

            trigger: footer,

            start: config.start,

            end: config.end,

            scrub: config.scrub,

            invalidateOnRefresh: true,

            markers: false,
          },
        });

        /* =================================
           PHASE 01 — RED TO BURGUNDY

           0% → 22%
        ================================= */

        timeline.to(
          gradient,

          {
            ...config.colors.burgundy,

            duration: 0.22,
          },

          0,
        );

        /* =================================
           PHASE 02 — BURGUNDY TO VIOLET

           22% → 46%
        ================================= */

        timeline.to(
          gradient,

          {
            ...config.colors.violet,

            duration: 0.24,
          },

          0.22,
        );

        /* =================================
           PHASE 03 — VIOLET TO BLUE

           46% → 78%
        ================================= */

        timeline.to(
          gradient,

          {
            ...config.colors.blue,

            duration: 0.32,
          },

          0.46,
        );

        /* =================================
           PHASE 04 — FINAL SETTLEMENT

           78% → 100%

           Electric blue centre.
           Midnight navy lower region.
        ================================= */

        timeline.to(
          gradient,

          {
            ...config.colors.settled,

            duration: 0.22,
          },

          0.78,
        );

        /* =================================
           NO CONTENT ANIMATION

           The footer's typography,
           contact links and navigation
           follow native document scroll.

           No y transforms.
           No opacity animation.
           No independent entrance.
        ================================= */
      },
    );

    /* =====================================
       PRELOADER SYNCHRONIZATION
    ===================================== */

    window.addEventListener(
      "intro:complete",

      refresh,
    );

    /* =====================================
       FONT AND LAYOUT SYNCHRONIZATION
    ===================================== */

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
  }, [footerRef]);
}
