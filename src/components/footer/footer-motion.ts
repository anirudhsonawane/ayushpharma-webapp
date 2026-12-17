import { useLayoutEffect } from "react";

import type { RefObject } from "react";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   CHROMATIC HORIZON REVEAL

   White → Warm Rose → Violet → Venice Blue

   Native scroll.
   Bidirectional scrub.
   No pinning.
   No wheel interception.
========================================= */

export const FOOTER_MOTION = {
  reveal: {
    start: "top bottom",
    end: "top 5%",
    scrub: 0.35,
  },

  chromatic: {
    initialWarmth: 0.85,
    intermediateWarmth: 0.42,
    finalWarmth: 0,
  },

  content: {
    travel: 34,
    mobileTravel: 18,
  },
} as const;

/* =========================================
   FOOTER MOTION HOOK
========================================= */

export function useFooterMotion(footerRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const footer = footerRef.current;

    if (!footer) return;

    const gradient = footer.querySelector<HTMLElement>(".aurora-gradient");

    const top = footer.querySelector<HTMLElement>(".monumental-footer-top");

    const brand = footer.querySelector<HTMLElement>(".monumental-footer-brand");

    if (!gradient || !top || !brand) {
      return;
    }

    const config = FOOTER_MOTION;

    const media = gsap.matchMedia();

    let disposed = false;

    let refreshFrame = 0;

    /* =====================================
       SAFE REFRESH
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
       RESPONSIVE MOTION
    ===================================== */

    media.add(
      {
        desktop: "(min-width: 761px)",

        mobile: "(max-width: 760px)",

        reduceMotion: "(prefers-reduced-motion: reduce)",
      },

      (context) => {
        const conditions = context.conditions;

        const reduceMotion = conditions?.reduceMotion ?? false;

        const mobile = conditions?.mobile ?? false;

        /* =================================
           REDUCED MOTION
        ================================= */

        if (reduceMotion) {
          gsap.set(gradient, {
            "--footer-warmth": 0,
            "--footer-violet": 0,
          });

          gsap.set([top, brand], {
            y: 0,
          });

          return;
        }

        const travel = mobile
          ? config.content.mobileTravel
          : config.content.travel;

        /* =================================
           CHROMATIC INITIAL STATE

           The gradient begins with a warm
           horizon rather than a solid
           blue panel.
        ================================= */

        gsap.set(gradient, {
          "--footer-warmth": config.chromatic.initialWarmth,

          "--footer-violet": 0,
        });

        /* =================================
           SINGLE SCROLL-DRIVEN TIMELINE
        ================================= */

        const timeline = gsap.timeline({
          defaults: {
            ease: "none",
          },

          scrollTrigger: {
            id: "ape-footer-chromatic-horizon",

            trigger: footer,

            start: config.reveal.start,

            end: config.reveal.end,

            scrub: config.reveal.scrub,

            invalidateOnRefresh: true,

            markers: false,
          },
        });

        /* =================================
           PHASE 01

           WARM HORIZON → MUTED VIOLET
        ================================= */

        timeline.to(
          gradient,

          {
            "--footer-warmth": config.chromatic.intermediateWarmth,

            "--footer-violet": 0.65,

            duration: 0.42,
          },

          0,
        );

        /* =================================
           PHASE 02

           VIOLET → SIGNATURE VENICE BLUE
        ================================= */

        timeline.to(
          gradient,

          {
            "--footer-warmth": config.chromatic.finalWarmth,

            "--footer-violet": 0,

            duration: 0.58,
          },

          0.42,
        );

        /* =================================
           PHASE 03

           SUBTLE CONTENT SETTLEMENT

           The entire footer continues
           moving naturally with the page.

           No independent text stagger.
           No sudden opacity changes.
        ================================= */

        timeline.fromTo(
          [top, brand],

          {
            y: travel,
          },

          {
            y: 0,

            duration: 1,

            force3D: true,

            ease: "power2.out",
          },

          0,
        );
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
       FONT SYNCHRONIZATION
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
