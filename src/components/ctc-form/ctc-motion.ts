import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   MAGNETIC APERTURE TRANSITION
========================================= */

export const CONTACT_APERTURE = {
  compression: 0.7,

  scroll: 1.4,

  ease: "power4.inOut",
} as const;

/* =========================================
   PLAY MAGNETIC APERTURE

   Animate only the inner CTA layers.

   The existing kinetic intro retains
   ownership of the outer anchor.
========================================= */

export function playContactAperture(link: HTMLAnchorElement): () => void {
  const surface = link.querySelector<HTMLElement>(".ctc-surface");

  const label = link.querySelector<HTMLElement>(".ctc-label");

  const icon = link.querySelector<HTMLElement>(".ctc-icon");

  const disc = link.querySelector<HTMLElement>(".ctc-disc");

  const arrow = link.querySelector<SVGSVGElement>(".ctc-icon svg");

  /* VALIDATE REQUIRED ELEMENTS */

  if (!surface || !label || !icon || !disc || !arrow) {
    return () => {};
  }

  /* =======================================
     RESPONSIVE BUTTON GEOMETRY
  ======================================= */

  const width = link.offsetWidth;

  const height = link.offsetHeight;

  if (!width || !height) {
    return () => {};
  }

  const iconCenter = icon.offsetLeft + icon.offsetWidth / 2;

  const travel = height / 2 - iconCenter;

  /* PREVENT DUPLICATE ACTIVATIONS */

  link.setAttribute("data-ctc-active", "");

  /* =======================================
     GSAP CONTEXT
  ======================================= */

  const context = gsap.context(() => {
    /* INITIAL BUTTON SURFACE */

    gsap.set(surface, {
      width,
      right: "auto",
      backgroundColor: "#dfff40",
    });

    /* INITIAL ICON POSITION */

    gsap.set(icon, {
      x: 0,
      "--ctc-disc-size": `${height * 0.78}px`,
    });

    /* INITIAL MAGNETIC DISC */

    gsap.set(disc, {
      x: 0,
      y: 0,
      xPercent: -50,
      yPercent: -50,
      scale: 0,
    });

    /* INITIAL ARROW */

    gsap.set(arrow, {
      x: 0,
      y: 0,
      rotation: 0,
      transformOrigin: "50% 50%",
    });

    /* =====================================
       MASTER BUTTON TIMELINE
    ===================================== */

    const timeline = gsap.timeline({
      defaults: {
        ease: CONTACT_APERTURE.ease,
      },
    });

    timeline

      /* 01 — MAGNETIC COMPRESSION */

      .to(
        surface,
        {
          width: width * 0.85 + height * 0.15,
          duration: 0.2,
        },
        0,
      )

      .to(
        icon,
        {
          x: travel * 0.15,
          duration: 0.2,
        },
        0,
      )

      /* 02 — DARK CIRCULAR ENCLOSURE */

      .to(
        disc,
        {
          scale: 1,
          duration: 0.25,
        },
        0.1,
      )

      .to(
        arrow,
        {
          color: "#dfff40",
          duration: 0.2,
        },
        0.15,
      )

      /* 03 — TYPOGRAPHIC APERTURE */

      .to(
        surface,
        {
          width: height,
          duration: 0.5,
        },
        0.2,
      )

      .to(
        icon,
        {
          x: travel,
          duration: 0.5,
        },
        0.2,
      )

      .to(
        label,
        {
          x: -24,
          autoAlpha: 0,
          duration: 0.27,
        },
        0.19,
      )

      /* 04 — DIRECTIONAL HANDOFF */

      .to(
        arrow,
        {
          rotation: 135,
          duration: 0.4,
        },
        0.3,
      );
  }, link);

  /* =======================================
     RESET CTA

     Restore original responsive dimensions,
     colours and hover functionality.

     Called on completion or interruption.
  ======================================= */

  let reset = false;

  return () => {
    if (reset) return;

    reset = true;

    context.revert();

    link.removeAttribute("data-ctc-active");
  };
}
