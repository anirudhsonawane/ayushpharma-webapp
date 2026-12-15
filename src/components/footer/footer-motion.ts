import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   MONUMENTAL DEPTH REVEAL

   TRUSTED CLIENTS <-> FOOTER

   One synchronized GSAP timeline.

   - Full footer canvas movement
   - Subtle outgoing depth
   - Synchronized wordmark reveal
   - Responsive viewport geometry
   - Native footer overflow
   - Bidirectional animation
   - Continuous client carousel

   No independent ScrollTrigger.
   No additional wheel listeners.
========================================= */

export const FOOTER_MOTION = {
  /* MASTER TIMING */

  forwardDuration: 1.8,

  reverseDuration: 1.5,

  ease: "power2.inOut",

  /* OUTGOING CANVAS */

  depth: 8,

  outgoingScale: 0.955,

  /* CLIENT CONTENT */

  clientTravel: -6,

  clientScale: 0.99,

  /* INCOMING FOOTER */

  incomingTravel: 100,

  /* WORDMARK REVEAL */

  wordmark: {
    start: 0.12,

    end: 0.82,

    travel: 100,

    ease: "power2.out",
  },

  /* SUBTITLE REVEAL */

  subtitle: {
    start: 0.38,

    end: 0.92,

    travel: 100,

    ease: "power2.out",
  },
} as const;

/* =========================================
   TYPES
========================================= */

type FooterState = "hidden" | "transitioning" | "active";

type SavedStyle = {
  value: string;

  priority: string;
};

/* =========================================
   SHARED UTILITIES
========================================= */

function saveStyle(
  element: HTMLElement,

  property: string,
): SavedStyle {
  return {
    value: element.style.getPropertyValue(property),

    priority: element.style.getPropertyPriority(property),
  };
}

function restoreStyle(
  element: HTMLElement,

  property: string,

  original: SavedStyle,
) {
  if (original.value) {
    element.style.setProperty(
      property,

      original.value,

      original.priority,
    );
  } else {
    element.style.removeProperty(property);
  }
}

/* =========================================
   INITIALIZE FOOTER MOTION
========================================= */

export function initializeFooterMotion(
  footer: HTMLElement,

  outgoing: HTMLElement,

  clientContent: HTMLElement,
) {
  const config = FOOTER_MOTION;

  /* =======================================
     SHARED STICKY VIEWPORT
  ======================================= */

  const viewport = footer.closest<HTMLElement>(".ayush-cascade-viewport");

  /* =======================================
     FOOTER ELEMENTS
  ======================================= */

  const canvas = footer.querySelector<HTMLElement>(
    ".monumental-footer-curtain",
  );

  const wordmark = footer.querySelector<HTMLElement>(
    ".monumental-footer-wordmark",
  );

  const subtitle = footer.querySelector<HTMLElement>(
    ".monumental-footer-subtitle",
  );

  /* =======================================
     ELEMENT VALIDATION
  ======================================= */

  if (!canvas || !wordmark || !subtitle) {
    console.warn("AYUSH: Footer motion elements are missing.");

    return {
      render: (_value: number) => {},

      destroy: () => {},
    };
  }

  /* =======================================
     PRESERVE ORIGINAL STATES
  ======================================= */

  const originalFooterInert = footer.inert;

  const originalOutgoingInert = outgoing.inert;

  const originalState = footer.getAttribute("data-footer-state");

  const originalPointerEvents = saveStyle(outgoing, "pointer-events");

  /* =======================================
     TEMPORARY VIEWPORT BACKDROP

     Keep the exposed area white when
     the outgoing section scales.

     Restore the original backdrop as
     soon as the transition finishes.
  ======================================= */

  let originalBackdrop: {
    color: SavedStyle;

    image: SavedStyle;
  } | null = null;

  function enableBackdrop() {
    if (!viewport || originalBackdrop) {
      return;
    }

    originalBackdrop = {
      color: saveStyle(
        viewport,

        "background-color",
      ),

      image: saveStyle(
        viewport,

        "background-image",
      ),
    };

    viewport.style.setProperty(
      "background-color",

      "#ffffff",
    );

    viewport.style.setProperty(
      "background-image",

      "none",
    );
  }

  function restoreBackdrop() {
    if (!viewport || !originalBackdrop) {
      return;
    }

    restoreStyle(
      viewport,

      "background-color",

      originalBackdrop.color,
    );

    restoreStyle(
      viewport,

      "background-image",

      originalBackdrop.image,
    );

    originalBackdrop = null;
  }

  /* =======================================
     MASTER GSAP TIMELINE
  ======================================= */

  let timeline!: gsap.core.Timeline;

  const context = gsap.context(() => {
    /* =====================================
       FOOTER LAYERING

       Footer and About share one grid cell.

       The footer is rendered after About
       and therefore appears above it at
       the same stacking level.

       The persistent navbar remains above
       both sections.
    ===================================== */

    gsap.set(footer, {
      zIndex: 1,

      transformOrigin: "center top",

      force3D: true,
    });

    /* =====================================
       IMPORTANT:

       Do not independently translate the
       internal curtain.

       The entire footer root moves as
       one complete blue canvas.
    ===================================== */

    gsap.set(canvas, {
      y: 0,

      yPercent: 0,

      scale: 1,

      clipPath: "none",
    });

    timeline = gsap.timeline({
      paused: true,

      defaults: {
        ease: "none",
      },
    });

    /* =====================================
       01 — OUTGOING SECTION DEPTH

       The previous section recedes
       subtly rather than disappearing
       at a different scroll speed.
    ===================================== */

    timeline.fromTo(
      outgoing,

      {
        yPercent: 0,

        scale: 1,

        transformOrigin: "center center",
      },

      {
        yPercent: -config.depth,

        scale: config.outgoingScale,

        force3D: true,

        duration: 1,
      },

      0,
    );

    /* =====================================
       02 — CLIENT CONTENT PARALLAX

       Only the parent card moves.

       Individual client logos retain
       their original continuous ticker.
    ===================================== */

    timeline.fromTo(
      clientContent,

      {
        yPercent: 0,

        scale: 1,
      },

      {
        yPercent: config.clientTravel,

        scale: config.clientScale,

        force3D: true,

        duration: 1,
      },

      0,
    );

    /* =====================================
       03 — COMPLETE FOOTER CANVAS

       The background, headline, CTA,
       navigation and wordmark enter
       together.

       Percentage-based movement avoids
       stale viewport-height calculations
       when Safari resizes.
    ===================================== */

    timeline.fromTo(
      footer,

      {
        yPercent: config.incomingTravel,
      },

      {
        yPercent: 0,

        duration: 1,

        force3D: true,
      },

      0,
    );

    /* =====================================
       04 — MONUMENTAL WORDMARK

       Reveal inside the existing
       typography overflow mask.
    ===================================== */

    timeline.fromTo(
      wordmark,

      {
        yPercent: config.wordmark.travel,
      },

      {
        yPercent: 0,

        duration: config.wordmark.end - config.wordmark.start,

        ease: config.wordmark.ease,

        force3D: true,
      },

      config.wordmark.start,
    );

    /* =====================================
       05 — COMPANY SUBTITLE
    ===================================== */

    timeline.fromTo(
      subtitle,

      {
        yPercent: config.subtitle.travel,
      },

      {
        yPercent: 0,

        duration: config.subtitle.end - config.subtitle.start,

        ease: config.subtitle.ease,

        force3D: true,
      },

      config.subtitle.start,
    );
  });

  /* =======================================
     FOOTER STATE MANAGEMENT
  ======================================= */

  let lastState: FooterState | null = null;

  let destroyed = false;

  /* =======================================
     SYNCHRONIZED PROGRESS RENDERER

     The master scroll engine controls
     all progress values.

     0 = Clients

     1 = Footer

     Intermediate values work identically
     in both directions.
  ======================================= */

  function render(value: number) {
    if (destroyed) {
      return;
    }

    const progress = gsap.utils.clamp(0, 1, value);

    const state: FooterState =
      progress <= 0 ? "hidden" : progress >= 1 ? "active" : "transitioning";

    /* =====================================
       HANDLE STATE BEFORE RENDERING

       Avoid an incorrect initial frame
       when entering or leaving the footer.
    ===================================== */

    if (state !== lastState) {
      const previousState = lastState;

      lastState = state;

      footer.dataset.footerState = state;

      /* ===================================
         ACCESSIBILITY

         Footer links become interactive
         only when the footer is settled.
      =================================== */

      footer.inert = state !== "active";

      outgoing.inert = state !== "hidden" || originalOutgoingInert;

      /* ===================================
         OUTGOING INTERACTION
      =================================== */

      if (state === "hidden") {
        restoreStyle(
          outgoing,

          "pointer-events",

          originalPointerEvents,
        );
      } else {
        outgoing.style.setProperty(
          "pointer-events",

          "none",
        );
      }

      /* ===================================
         WHITE PARALLAX BACKDROP
      =================================== */

      if (state === "transitioning") {
        enableBackdrop();
      } else {
        restoreBackdrop();
      }

      /* ===================================
         NATIVE FOOTER OVERFLOW

         Preserve mobile footer scrolling.

         Reset its internal scroll position
         when a section transition begins
         or the footer becomes hidden.
      =================================== */

      if (
        state === "hidden" ||
        (state === "transitioning" && previousState === "active")
      ) {
        footer.scrollTop = 0;
      }
    }

    /* =====================================
       RENDER THE SINGLE GSAP TIMELINE

       No additional easing is applied
       to the complete timeline.

       The master scroll tween already
       supplies eased progress.
    ===================================== */

    timeline.progress(
      progress,

      true,
    );
  }

  /* INITIAL STATE */

  render(0);

  /* =======================================
     COMPLETE CLEANUP

     React HMR and reduced-motion support.

     Revert every GSAP-owned property.

     Restore the original DOM state.
  ======================================= */

  function destroy() {
    if (destroyed) {
      return;
    }

    destroyed = true;

    restoreBackdrop();

    context.revert();

    footer.inert = originalFooterInert;

    outgoing.inert = originalOutgoingInert;

    restoreStyle(
      outgoing,

      "pointer-events",

      originalPointerEvents,
    );

    if (originalState === null) {
      footer.removeAttribute("data-footer-state");
    } else {
      footer.setAttribute(
        "data-footer-state",

        originalState,
      );
    }
  }

  return {
    render,

    destroy,
  };
}
