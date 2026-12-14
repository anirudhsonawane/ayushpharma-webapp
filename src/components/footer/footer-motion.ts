import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   TRUSTED CLIENTS -> MONUMENTAL FOOTER

   LAYERED PARALLAX REVEAL

   01. Outgoing clients travel upward.
   02. Client content scales subtly.
   03. Footer rises at a slower speed.
   04. Editorial typography reveals.
   05. Monumental AYUSH wordmark appears.

   Continuous scroll in both directions.
========================================= */

export const FOOTER_MOTION = {
  transition: {
    duration: 1.8,

    scrub: 0.75,

    ease: "none",
  },

  /* =======================================
     OUTGOING TRUSTED CLIENTS
  ======================================= */

  clients: {
    scale: 0.965,

    travel: -12,

    ease: "power1.inOut",
  },

  /* =======================================
     INCOMING FOOTER PARALLAX

     Percentage of viewport height used
     to position the footer behind the
     outgoing Trusted Clients section.
  ======================================= */

  parallax: {
    desktopDepth: 0.78,

    mobileDepth: 0.45,

    maximumOverlap: 0.8,

    mobileBreakpoint: 600,

    ease: "none",
  },

  /* =======================================
     EDITORIAL HEADLINE
  ======================================= */

  heading: {
    start: 0.2,

    duration: 1.05,

    stagger: 0.08,

    travel: 105,

    ease: "power3.out",
  },

  /* =======================================
     SMALL EYEBROW TEXT
  ======================================= */

  eyebrow: {
    start: 0.15,

    duration: 0.65,

    travel: 16,

    ease: "power2.out",
  },

  /* =======================================
     CIRCULAR CTA
  ======================================= */

  cta: {
    start: 0.3,

    duration: 0.8,

    ease: "power2.out",
  },

  /* =======================================
     NAVIGATION AND CONTACT INFORMATION
  ======================================= */

  information: {
    start: 0.45,

    duration: 0.85,

    travel: 24,

    ease: "power3.out",
  },

  /* =======================================
     MONUMENTAL AYUSH WORDMARK
  ======================================= */

  wordmark: {
    start: 0.6,

    duration: 1.2,

    travel: 108,

    ease: "power4.out",
  },

  /* =======================================
     PHARMA & ENGINEERING SUBTITLE
  ======================================= */

  subtitle: {
    start: 0.85,

    duration: 0.95,

    travel: 105,

    ease: "power3.out",
  },

  /* =======================================
     COPYRIGHT AND BACK TO TOP
  ======================================= */

  bottom: {
    start: 1.05,

    duration: 0.75,

    travel: 12,

    ease: "power2.out",
  },

  /* =======================================
     SCROLLTRIGGER CONFIGURATION
  ======================================= */

  trigger: {
    start: "top bottom",

    end: "clamp(top top)",

    markers: false,
  },
};

/* =========================================
   INITIALIZE FOOTER MOTION
========================================= */

export function initializeFooterMotion(footer: HTMLElement) {
  /* =======================================
     EXISTING MASTER SCROLL CONTAINER
  ======================================= */

  const cascadeTrack = document.querySelector<HTMLElement>(
    ".ayush-cascade-track",
  );

  /* =======================================
     EXISTING TRUSTED CLIENTS SECTION

     The logo carousel is not modified.

     Only the parent content container
     receives the outgoing parallax.
  ======================================= */

  const clientsSection = cascadeTrack?.querySelector<HTMLElement>(
    ".trusted-clients-stage",
  );

  const clientsCard = clientsSection?.querySelector<HTMLElement>(
    ".trusted-clients-card",
  );

  /* =======================================
     EXISTING FOOTER ELEMENTS
  ======================================= */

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

  /* =======================================
     REQUIRED ELEMENT VALIDATION
  ======================================= */

  if (
    !cascadeTrack ||
    !clientsSection ||
    !clientsCard ||
    !curtain ||
    !headings.length ||
    !eyebrow ||
    !cta ||
    !information ||
    !wordmark ||
    !subtitle ||
    !bottom
  ) {
    console.warn("AYUSH: Footer parallax animation elements are missing.");

    return () => {};
  }

  /* =======================================
     STABLE ELEMENT REFERENCES

     Preserve TypeScript narrowing inside
     callbacks and responsive calculations.
  ======================================= */

  const track: HTMLElement = cascadeTrack;

  const clientContent: HTMLElement = clientsCard;

  const footerCanvas: HTMLElement = curtain;

  const footerEyebrow: HTMLElement = eyebrow;

  const footerCTA: HTMLElement = cta;

  const footerInformation: HTMLElement = information;

  const footerWordmark: HTMLElement = wordmark;

  const footerSubtitle: HTMLElement = subtitle;

  const footerBottom: HTMLElement = bottom;

  /* =======================================
     GSAP RESPONSIVE MEDIA CONTROLLER
  ======================================= */

  const media = gsap.matchMedia();

  let initialized = false;

  let disposed = false;

  let refreshFrame = 0;

  /* =======================================
     RESPONSIVE PARALLAX DISTANCE

     Desktop:
     Strong cinematic layered effect.

     Mobile:
     Reduced travel to preserve readability
     and short footer layouts.
  ======================================= */

  function getParallaxDistance() {
    const config = FOOTER_MOTION.parallax;

    const isMobile = window.innerWidth <= config.mobileBreakpoint;

    const depth = isMobile ? config.mobileDepth : config.desktopDepth;

    const viewportTravel = window.innerHeight * depth;

    const maximumTravel = footer.offsetHeight * config.maximumOverlap;

    return Math.min(viewportTravel, maximumTravel);
  }

  /* =======================================
     REFRESH SCROLLTRIGGER

     Recalculate after the existing
     preloader and layout initialization.
  ======================================= */

  function requestRefresh() {
    if (disposed) return;

    if (refreshFrame) {
      window.cancelAnimationFrame(refreshFrame);
    }

    refreshFrame = window.requestAnimationFrame(() => {
      refreshFrame = 0;

      if (disposed) return;

      ScrollTrigger.refresh();
      ScrollTrigger.update();
    });
  }

  /* =======================================
     INITIALIZE AFTER PRELOADER
  ======================================= */

  function initialize() {
    if (initialized || disposed) {
      return;
    }

    initialized = true;

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const config = FOOTER_MOTION;

      /* =================================
           LAYER STACK

           Existing clients stay above
           the incoming footer.

           The footer is positioned behind
           the outgoing cascade.
        ================================= */

      gsap.set(track, {
        zIndex: 2,
      });

      gsap.set(footer, {
        zIndex: 1,

        backgroundColor: window.getComputedStyle(footerCanvas).backgroundColor,
      });

      /* =================================
           REMOVE OLD CURTAIN MASK

           The previous clip-path reveal
           is replaced completely.
        ================================= */

      gsap.set(footerCanvas, {
        clipPath: "none",

        transformOrigin: "center bottom",

        force3D: true,
      });

      /* =================================
           MASTER PARALLAX TIMELINE

           Native scrolling supplies the
           movement through the viewport.

           GSAP creates the difference in
           travel between the two layers.
        ================================= */

      const timeline = gsap.timeline({
        paused: true,

        defaults: {
          ease: "none",
        },
      });

      /* =================================
           01 — OUTGOING CLIENT CONTENT

           Preserve the existing horizontal
           rotation of every client logo.

           The entire content container
           moves as one independent layer.
        ================================= */

      timeline.fromTo(
        clientContent,
        {
          yPercent: 0,

          scale: 1,
        },
        {
          yPercent: config.clients.travel,

          scale: config.clients.scale,

          duration: config.transition.duration,

          ease: config.clients.ease,
        },
        0,
      );

      /* =================================
           02 — INCOMING FOOTER CANVAS

           At the beginning, the blue
           footer sits partially behind
           the existing clients section.

           As the user scrolls, its offset
           gradually returns to zero.

           This creates the slower,
           cinematic parallax movement.
        ================================= */

      timeline.fromTo(
        footerCanvas,
        {
          y: () => -getParallaxDistance(),
        },
        {
          y: 0,

          duration: config.transition.duration,

          ease: config.parallax.ease,

          force3D: true,
        },
        0,
      );

      /* =================================
           03 — EYEBROW REVEAL

           THE NEXT STEP IS YOURS.
        ================================= */

      timeline.fromTo(
        footerEyebrow,
        {
          opacity: 0,

          y: config.eyebrow.travel,
        },
        {
          opacity: 1,

          y: 0,

          duration: config.eyebrow.duration,

          ease: config.eyebrow.ease,
        },
        config.eyebrow.start,
      );

      /* =================================
           04 — HEADLINE MASK REVEAL

           Let's engineer
           what's next.
        ================================= */

      timeline.fromTo(
        headings,
        {
          yPercent: config.heading.travel,
        },
        {
          yPercent: 0,

          duration: config.heading.duration,

          stagger: config.heading.stagger,

          ease: config.heading.ease,
        },
        config.heading.start,
      );

      /* =================================
           05 — CONTACT CTA

           Opacity animation only.

           Preserve the existing CSS
           scale and arrow hover effects.
        ================================= */

      timeline.fromTo(
        footerCTA,
        {
          opacity: 0.5,
        },
        {
          opacity: 1,

          duration: config.cta.duration,

          ease: config.cta.ease,
        },
        config.cta.start,
      );

      /* =================================
           06 — FOOTER INFORMATION
        ================================= */

      timeline.fromTo(
        footerInformation,
        {
          opacity: 0.5,

          y: config.information.travel,
        },
        {
          opacity: 1,

          y: 0,

          duration: config.information.duration,

          ease: config.information.ease,
        },
        config.information.start,
      );

      /* =================================
           07 — MONUMENTAL AYUSH WORDMARK

           Reveal from underneath the
           existing typography mask.
        ================================= */

      timeline.fromTo(
        footerWordmark,
        {
          yPercent: config.wordmark.travel,
        },
        {
          yPercent: 0,

          duration: config.wordmark.duration,

          ease: config.wordmark.ease,
        },
        config.wordmark.start,
      );

      /* =================================
           08 — COMPANY SUBTITLE
        ================================= */

      timeline.fromTo(
        footerSubtitle,
        {
          yPercent: config.subtitle.travel,
        },
        {
          yPercent: 0,

          duration: config.subtitle.duration,

          ease: config.subtitle.ease,
        },
        config.subtitle.start,
      );

      /* =================================
           09 — COPYRIGHT / BACK TO TOP
        ================================= */

      timeline.fromTo(
        footerBottom,
        {
          opacity: 0.5,

          y: config.bottom.travel,
        },
        {
          opacity: 1,

          y: 0,

          duration: config.bottom.duration,

          ease: config.bottom.ease,
        },
        config.bottom.start,
      );

      /* =================================
           10 — SCROLLTRIGGER

           Continuous user-based scroll.

           No new snap points.
           No additional pinned section.
           No wheel event interception.
           No conflict with master scroll.

           Automatically reverses when
           scrolling towards the clients.
        ================================= */

      const trigger = ScrollTrigger.create({
        id: "ayush-monumental-footer",

        trigger: footer,

        start: config.trigger.start,

        end: config.trigger.end,

        animation: timeline,

        scrub: config.transition.scrub,

        invalidateOnRefresh: true,

        markers: config.trigger.markers,
      });

      /* =================================
           KEYBOARD ACCESSIBILITY

           If the user navigates directly
           to footer links using Tab,
           reveal the footer completely.

           Mouse users retain their
           continuous scroll behaviour.
        ================================= */

      function handleKeyboardFocus(event: FocusEvent) {
        const target = event.target;

        if (!(target instanceof HTMLElement)) {
          return;
        }

        if (!target.matches(":focus-visible")) {
          return;
        }

        if (trigger.progress < 1) {
          window.scrollTo({
            top: trigger.end,

            behavior: "instant",
          });

          ScrollTrigger.update();
        }

        /* Complete the current scrub. */

        trigger.getTween()?.progress(1);

        timeline.progress(1);
      }

      footer.addEventListener("focusin", handleKeyboardFocus);

      /* =================================
           RESPONSIVE REFRESH

           ScrollTrigger handles normal
           resize events automatically.

           Function-based parallax values
           are recalculated on refresh.
        ================================= */

      requestRefresh();

      /* =================================
           MEDIA QUERY CLEANUP

           GSAP matchMedia restores
           original transforms and styles.

           Prevent duplicate triggers
           during React HMR.
        ================================= */

      return () => {
        footer.removeEventListener("focusin", handleKeyboardFocus);
      };
    });

    /* =====================================
       FONT LOADING COMPATIBILITY

       Recalculate footer dimensions when
       Surgena and Soiren are available.
    ===================================== */

    void document.fonts.ready.then(() => {
      if (disposed) return;

      requestRefresh();
    });

    requestRefresh();
  }

  /* =======================================
     EXISTING PRELOADER COMPATIBILITY
  ======================================= */

  if (document.documentElement.classList.contains("is-loading")) {
    window.addEventListener("intro:complete", initialize, { once: true });
  } else {
    initialize();
  }

  /* =======================================
     COMPLETE CLEANUP

     Remove preloader listener.
     Cancel scheduled refresh.
     Revert GSAP media context.
     Restore original client transforms.
     Restore original footer styles.
     Destroy associated ScrollTriggers.
  ======================================= */

  return () => {
    disposed = true;

    window.removeEventListener("intro:complete", initialize);

    if (refreshFrame) {
      window.cancelAnimationFrame(refreshFrame);

      refreshFrame = 0;
    }

    media.revert();
  };
}
