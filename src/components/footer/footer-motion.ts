import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   FOOTER MASTER ANIMATION CONTROLS
========================================= */

export const FOOTER_MOTION = {
  curtain: {
    duration: 1.6,
    ease: "power3.inOut",
  },

  heading: {
    duration: 1.1,
    stagger: 0.09,
    ease: "power3.out",
  },

  wordmark: {
    duration: 1.2,
    ease: "power4.out",
  },

  subtitle: {
    duration: 0.9,
    ease: "power3.out",
  },

  information: {
    duration: 0.8,
    ease: "power2.out",
  },

  trigger: {
    start: "top 92%",
    end: "top 15%",
    markers: false,
  },
};

/* =========================================
   INITIALIZE FOOTER
========================================= */

export function initializeFooterMotion(footer: HTMLElement) {
  const curtain = footer.querySelector<HTMLElement>(
    ".monumental-footer-curtain",
  );

  const headings = Array.from(
    footer.querySelectorAll<HTMLElement>(".monumental-footer-heading-line"),
  );

  const eyebrow = footer.querySelector<HTMLElement>(
    ".monumental-footer-eyebrow",
  );

  const cta = footer.querySelector<HTMLElement>(".monumental-footer-cta");

  const information = footer.querySelector<HTMLElement>(
    ".monumental-footer-information",
  );

  const wordmark = footer.querySelector<HTMLElement>(
    ".monumental-footer-wordmark",
  );

  const subtitle = footer.querySelector<HTMLElement>(
    ".monumental-footer-subtitle",
  );

  const bottom = footer.querySelector<HTMLElement>(".monumental-footer-bottom");

  if (
    !curtain ||
    !headings.length ||
    !eyebrow ||
    !cta ||
    !information ||
    !wordmark ||
    !subtitle ||
    !bottom
  ) {
    return () => {};
  }

  const media = gsap.matchMedia();

  let initialized = false;
  let refreshFrame = 0;

  /* =======================================
     WAIT FOR EXISTING PRELOADER
  ======================================= */

  const initialize = () => {
    if (initialized) return;

    initialized = true;

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const config = FOOTER_MOTION;

      /* INITIAL STATES */

      gsap.set(curtain, {
        clipPath: "inset(100% 0% 0% 0%)",
      });

      gsap.set(headings, {
        yPercent: 110,
      });

      gsap.set(eyebrow, {
        opacity: 0,
        y: 12,
      });

      gsap.set(cta, {
        opacity: 0,
        scale: 0.85,
      });

      gsap.set(information, {
        opacity: 0,
        y: 24,
      });

      gsap.set(wordmark, {
        yPercent: 110,
      });

      gsap.set(subtitle, {
        yPercent: 110,
      });

      gsap.set(bottom, {
        opacity: 0,
      });

      /* =================================
           MASTER FOOTER TIMELINE
        ================================= */

      const timeline = gsap.timeline({
        paused: true,

        defaults: {
          overwrite: "auto",
        },
      });

      /* CURTAIN REVEAL */

      timeline.to(
        curtain,
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: config.curtain.duration,
          ease: config.curtain.ease,
        },
        0,
      );

      /* EYEBROW */

      timeline.to(
        eyebrow,
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power2.out",
        },
        0.35,
      );

      /* HEADLINE */

      timeline.to(
        headings,
        {
          yPercent: 0,
          duration: config.heading.duration,
          stagger: config.heading.stagger,
          ease: config.heading.ease,
        },
        0.35,
      );

      /* CONTACT BUTTON */

      timeline.to(
        cta,
        {
          opacity: 1,
          scale: 1,
          duration: 0.8,
          ease: "power3.out",
        },
        0.55,
      );

      /* NAVIGATION */

      timeline.to(
        information,
        {
          opacity: 1,
          y: 0,
          duration: config.information.duration,
          ease: config.information.ease,
        },
        0.7,
      );

      /* MONUMENTAL WORDMARK */

      timeline.to(
        wordmark,
        {
          yPercent: 0,
          duration: config.wordmark.duration,
          ease: config.wordmark.ease,
        },
        0.4,
      );

      /* COMPANY SUBTITLE */

      timeline.to(
        subtitle,
        {
          yPercent: 0,
          duration: config.subtitle.duration,
          ease: config.subtitle.ease,
        },
        0.9,
      );

      /* COPYRIGHT */

      timeline.to(
        bottom,
        {
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
        },
        1.1,
      );

      /* =================================
           SCROLLTRIGGER

           Independent of the About Us
           scroll controller.
        ================================= */

      const trigger = ScrollTrigger.create({
        id: "ayush-monumental-footer",

        trigger: footer,

        start: config.trigger.start,
        end: config.trigger.end,

        animation: timeline,

        toggleActions: "play none none reverse",

        markers: config.trigger.markers,
      });

      /* KEYBOARD ACCESSIBILITY */

      const handleFocus = () => {
        timeline.progress(1).pause();
      };

      footer.addEventListener("focusin", handleFocus);

      return () => {
        footer.removeEventListener("focusin", handleFocus);

        trigger.kill();
        timeline.kill();
      };
    });

    refreshFrame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  };

  if (document.documentElement.classList.contains("is-loading")) {
    window.addEventListener("intro:complete", initialize, { once: true });
  } else {
    initialize();
  }

  /* =======================================
     CLEANUP
  ======================================= */

  return () => {
    window.removeEventListener("intro:complete", initialize);

    cancelAnimationFrame(refreshFrame);

    media.revert();
  };
}
