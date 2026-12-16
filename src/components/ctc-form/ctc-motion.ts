import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   MAGNETIC APERTURE PAGE TRANSITION
========================================= */

export const CONTACT_APERTURE = {
  compression: 0.7,
  scroll: 1.4,
  pageReveal: 1.2,
  contentReveal: 0.65,
  contentStagger: 0.045,

  ease: "power3.inOut",
  revealEase: "power4.inOut",
  contentEase: "power3.out",
} as const;

/* =========================================
   REDUCED MOTION
========================================= */

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* =========================================
   MAGNETIC BUTTON APERTURE

   Animate the inner surface independently
   of the original button dimensions.
========================================= */

function appendAperture(timeline: gsap.core.Timeline, trigger: HTMLElement) {
  const surface = trigger.querySelector<HTMLElement>(".ctc-surface");

  const label = trigger.querySelector<HTMLElement>(".ctc-label");

  const icon = trigger.querySelector<HTMLElement>(".ctc-icon");

  const disc = trigger.querySelector<HTMLElement>(".ctc-disc");

  const arrow = trigger.querySelector<SVGSVGElement>(".ctc-icon svg");

  if (!surface || !label || !icon || !disc || !arrow) {
    return;
  }

  const width = trigger.offsetWidth;
  const height = trigger.offsetHeight;

  if (!width || !height) {
    return;
  }

  const iconCenter = icon.offsetLeft + icon.offsetWidth / 2;

  const travel = height / 2 - iconCenter;

  const startingColor = window.getComputedStyle(surface).backgroundColor;

  /* Preserve the current hover position. */

  const arrowX = gsap.getProperty(arrow, "x");
  const arrowY = gsap.getProperty(arrow, "y");

  trigger.setAttribute("data-ctc-active", "");

  /* =======================================
     INITIAL BUTTON GEOMETRY
  ======================================= */

  gsap.set(surface, {
    width,
    right: "auto",
    backgroundColor: startingColor,
  });

  gsap.set(icon, {
    x: 0,
    "--ctc-disc-size": `${height * 0.78}px`,
  });

  gsap.set(disc, {
    xPercent: -50,
    yPercent: -50,
    x: 0,
    y: 0,
    scale: 0,
  });

  gsap.set(arrow, {
    x: arrowX,
    y: arrowY,
    rotation: 0,
    transformOrigin: "50% 50%",
  });

  /* =======================================
     01 — CHROMATIC RESET

     Smoothly transition from white hover
     to the original lime colour.
  ======================================= */

  timeline.to(
    surface,
    {
      backgroundColor: "#dfff40",
      duration: 0.22,
      ease: "power2.out",
    },
    0,
  );

  /* =======================================
     02 — CONTINUOUS MAGNETIC COMPRESSION

     One continuous tween prevents the
     previous segmented compression jerk.
  ======================================= */

  timeline.to(
    surface,
    {
      width: height,
      duration: CONTACT_APERTURE.compression,
      ease: CONTACT_APERTURE.ease,
    },
    0,
  );

  timeline.to(
    icon,
    {
      x: travel,
      duration: CONTACT_APERTURE.compression,
      ease: CONTACT_APERTURE.ease,
    },
    0,
  );

  /* =======================================
     03 — TYPOGRAPHIC DISAPPEARANCE
  ======================================= */

  timeline.to(
    label,
    {
      x: -18,
      autoAlpha: 0,
      duration: 0.24,
      ease: "power2.inOut",
    },
    0.06,
  );

  /* =======================================
     04 — MAGNETIC DISC
  ======================================= */

  timeline.to(
    disc,
    {
      scale: 1,
      duration: 0.43,
      ease: "power3.inOut",
    },
    0.16,
  );

  /* =======================================
     05 — DIRECTIONAL ARROW
  ======================================= */

  timeline.to(
    arrow,
    {
      x: 0,
      y: 0,
      rotation: 135,
      duration: 0.5,
      ease: "power3.inOut",
    },
    0.2,
  );

  timeline.to(
    arrow,
    {
      color: "#dfff40",
      duration: 0.24,
      ease: "power2.inOut",
    },
    0.26,
  );
}

/* =========================================
   FULL-SCREEN CONTACT PAGE TIMELINE
========================================= */

interface ContactMotionOptions {
  onOpened: () => void;
  onClosed: () => void;
}

export function createContactPageMotion(
  trigger: HTMLElement,
  dialog: HTMLDialogElement,
  options: ContactMotionOptions,
) {
  const panel = dialog.querySelector<HTMLElement>(".ctc-page-panel");

  const content = gsap.utils.toArray<HTMLElement>(
    dialog.querySelectorAll("[data-ctc-reveal]"),
  );

  if (!panel) {
    return null;
  }

  let timeline!: gsap.core.Timeline;

  let disposed = false;

  /* =======================================
     ISOLATED GSAP CONTEXT
  ======================================= */

  const context = gsap.context(() => {
    /* Contact page starts below viewport. */

    gsap.set(panel, {
      yPercent: 101,
    });

    /* Prepare staggered editorial content. */

    gsap.set(content, {
      y: 28,
      autoAlpha: 0,
    });

    /* One reversible master timeline. */

    timeline = gsap.timeline({
      paused: true,

      defaults: {
        overwrite: "auto",
      },

      onComplete: options.onOpened,

      onReverseComplete: options.onClosed,
    });

    /* =====================================
       PHASE 01 — CTA APERTURE
    ===================================== */

    appendAperture(timeline, trigger);

    /* =====================================
       PHASE 02 — FULL-SCREEN PAGE REVEAL

       No window scrolling or footer jump.
    ===================================== */

    timeline.to(
      panel,
      {
        yPercent: 0,
        duration: CONTACT_APERTURE.pageReveal,
        ease: CONTACT_APERTURE.revealEase,
      },
      CONTACT_APERTURE.compression,
    );

    /* =====================================
       PHASE 03 — EDITORIAL CONTENT REVEAL
    ===================================== */

    timeline.to(
      content,
      {
        y: 0,
        autoAlpha: 1,
        duration: CONTACT_APERTURE.contentReveal,
        stagger: CONTACT_APERTURE.contentStagger,
        ease: CONTACT_APERTURE.contentEase,
      },
      CONTACT_APERTURE.compression + 0.4,
    );
  });

  /* =======================================
     RETURN TRANSITION CONTROLS
  ======================================= */

  return {
    timeline,

    play() {
      if (disposed) return;

      timeline.timeScale(1);
      timeline.play();
    },

    reverse() {
      if (disposed) return;

      if (timeline.time() === 0) {
        options.onClosed();
        return;
      }

      /* Slightly faster but still cinematic
         reverse transition. */

      timeline.timeScale(1.25);
      timeline.reverse();
    },

    dispose() {
      if (disposed) return;

      disposed = true;

      context.revert();

      trigger.removeAttribute("data-ctc-active");
    },
  };
}

/* =========================================
   LEGACY CONTROLLER COMPATIBILITY

   Retain these exports because the existing
   scroll-controller.ts imports this function.

   The new CTA is a button rather than an
   anchor, so that legacy navigation branch
   is no longer activated by the hero CTA.
========================================= */

export function playContactAperture(link: HTMLAnchorElement): () => void {
  const context = gsap.context(() => {
    const timeline = gsap.timeline();

    appendAperture(timeline, link);
  });

  let disposed = false;

  return () => {
    if (disposed) return;

    disposed = true;

    context.revert();

    link.removeAttribute("data-ctc-active");
  };
}
