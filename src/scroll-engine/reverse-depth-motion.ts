/* =========================================
   AYUSH PHARMA & ENGINEERING

   GLOBAL REVERSE DEPTH EXCHANGE

   UPDATED:
   OUR VISION -> MEET THE FOUNDER

   - Stable founder profile snapshot
   - Independent outgoing white canvas
   - Preserved portrait composition
   - No reverse split animation
   - No competing GSAP timeline
   - Complete style restoration

   All movement remains controlled by
   the centralized GSAP scroll engine.
========================================= */

import type { SavedStyle } from "./scroll-types";

/* =========================================
   FOUNDER PROFILE ENDPOINT

   Freeze the temporary profile at its
   fully completed visual state.

   The real founder stage can then
   return to the introduction state.
========================================= */

const FOUNDER_PROFILE_STATE = {
  "--founder-travel": "1",

  "--founder-out": "1",

  "--founder-wipe": "1",

  "--founder-panel": "1",

  "--founder-role": "1",

  "--founder-title": "1",

  "--founder-message": "1",

  "--founder-body": "1",

  "--founder-detail": "1",

  "--methodology-founder-exit": "0",
} as const;

/* =========================================
   SNAPSHOT TYPES
========================================= */

type ReverseSnapshot = {
  element: HTMLElement;

  founderProfile: boolean;

  coverBackgroundImage: string;

  coverBackgroundColor: string;
};

/* =========================================
   INITIALIZE GLOBAL REVERSE MOTION
========================================= */

export function createReverseDepthExchange(section: HTMLElement) {
  /* =======================================
     ORIGINAL INLINE STYLES
  ======================================= */

  const originals = new Map<HTMLElement, Map<string, SavedStyle>>();

  const inertStates = new Map<HTMLElement, boolean>();

  let snapshot: ReverseSnapshot | null = null;

  /* =======================================
     SAVE AND APPLY TEMPORARY STYLES

     Every modified property is saved
     before the reverse renderer
     takes ownership of it.
  ======================================= */

  function set(element: HTMLElement, property: string, value: string) {
    let saved = originals.get(element);

    if (!saved) {
      saved = new Map();

      originals.set(element, saved);
    }

    if (!saved.has(property)) {
      saved.set(property, {
        value: element.style.getPropertyValue(property),

        priority: element.style.getPropertyPriority(property),
      });
    }

    if (element.style.getPropertyValue(property) !== value) {
      element.style.setProperty(property, value);
    }
  }

  /* =======================================
     DISABLE TEMPORARY INTERACTION
  ======================================= */

  function disable(element: HTMLElement) {
    if (!inertStates.has(element)) {
      inertStates.set(element, element.inert);
    }

    element.inert = true;
  }

  /* =======================================
     FOUNDER BACKDROP

     Keep the original gradient visible
     behind the slightly scaled founder
     introduction.

     Prevent exposed white edges during
     the reverse Depth Exchange.
  ======================================= */

  function applyFounderBackdrop() {
    if (!snapshot || !snapshot.founderProfile) {
      return;
    }

    set(
      section,
      "background-color",

      snapshot.coverBackgroundColor === "rgba(0, 0, 0, 0)" ||
        snapshot.coverBackgroundColor === "transparent"
        ? "#071a3d"
        : snapshot.coverBackgroundColor,
    );

    set(
      section,
      "background-image",

      snapshot.coverBackgroundImage,
    );

    set(
      section,
      "background-position",

      "center center",
    );

    set(
      section,
      "background-size",

      "cover",
    );

    set(
      section,
      "background-repeat",

      "no-repeat",
    );
  }

  /* =======================================
     PHYSICAL PANEL RENDERER

     Shared across all existing reverse
     section transitions.

     No additional scroll listeners.
  ======================================= */

  function panel(
    element: HTMLElement,

    transform: string,

    zIndex: number,
  ) {
    /* EXISTING PANEL VISIBILITY */

    set(element, "visibility", "visible");

    set(element, "opacity", "1");

    /* DEPTH EXCHANGE GEOMETRY */

    set(element, "transform", transform);

    set(element, "transform-origin", "center center");

    /* REMOVE FORWARD REVEAL MASK */

    set(element, "clip-path", "none");

    set(element, "-webkit-clip-path", "none");

    /* LAYER STACK */

    set(element, "z-index", String(zIndex));

    set(element, "will-change", "transform");

    set(element, "pointer-events", "none");

    disable(element);

    /* =====================================
       SPECIAL FOUNDER PROFILE HANDOFF

       The founder introduction remains
       fully composed underneath the
       outgoing Our Vision snapshot.
    ===================================== */

    if (snapshot?.founderProfile && element.matches(".founder-stage")) {
      applyFounderBackdrop();

      set(element, "backface-visibility", "hidden");

      set(element, "-webkit-backface-visibility", "hidden");
    }
  }

  /* =======================================
     RESTORE PREVIOUS FRAME

     Only restore temporary reverse
     properties.

     Existing forward renderers retain
     ownership of their own animations.
  ======================================= */

  function restoreFrame() {
    originals.forEach((styles, element) => {
      styles.forEach(({ value, priority }, property) => {
        if (value) {
          element.style.setProperty(property, value, priority);
        } else {
          element.style.removeProperty(property);
        }
      });
    });

    originals.clear();

    /* RESTORE ORIGINAL INTERACTION */

    inertStates.forEach((value, element) => {
      element.inert = value;
    });

    inertStates.clear();
  }

  /* =======================================
     REMOVE TEMPORARY VISUAL SNAPSHOT
  ======================================= */

  function removeSnapshot() {
    snapshot?.element.remove();

    snapshot = null;
  }

  /* =======================================
     REMOVE DUPLICATE DOCUMENT IDS

     Snapshot elements are decorative.

     They must never interfere with
     navigation anchors or accessibility.
  ======================================= */

  function sanitizeSnapshot(copy: HTMLElement) {
    copy.removeAttribute("id");

    copy.querySelectorAll("[id]").forEach((node) => {
      node.removeAttribute("id");
    });

    copy.setAttribute("aria-hidden", "true");

    copy.inert = true;

    copy
      .querySelectorAll<HTMLElement>(
        [
          "a",
          "button",
          "input",
          "textarea",
          "select",
          "[tabindex]",
          "[contenteditable]",
        ].join(", "),
      )
      .forEach((element) => {
        element.setAttribute("tabindex", "-1");
      });
  }

  /* =======================================
     FREEZE FOUNDER PROFILE

     IMPORTANT:

     The original Founder Introduction
     and Our Vision share one physical
     DOM stage.

     This temporary copy must retain
     the finished profile independently
     of the real stage's CSS variables.
  ======================================= */

  function freezeFounderProfile(copy: HTMLElement) {
    /* LOCK COMPLETED PROFILE VIEW */

    copy.setAttribute("data-founder-view", "profile");

    copy.removeAttribute("data-methodology-exit");

    /* =====================================
       LOCK PROFILE CSS VARIABLES

       Prevent the original shared
       portrait timeline from affecting
       the temporary outgoing canvas.
    ===================================== */

    Object.entries(FOUNDER_PROFILE_STATE).forEach(([property, value]) => {
      copy.style.setProperty(property, value);
    });

    /* =====================================
       REMOVE INTRODUCTION CONTENT

       The blue founder cover must not
       appear inside the white profile
       snapshot.
    ===================================== */

    copy
      .querySelectorAll(".founder-cover, .founder-dark-canvas")
      .forEach((element) => {
        element.remove();
      });

    /* =====================================
       STABLE WHITE CANVAS
    ===================================== */

    copy.style.setProperty("background-color", "#ffffff");

    copy.style.setProperty("background-image", "none");

    const whiteCanvas = copy.querySelector<HTMLElement>(
      ".founder-white-canvas",
    );

    if (whiteCanvas) {
      Object.assign(whiteCanvas.style, {
        opacity: "1",

        visibility: "visible",

        background: "#ffffff",

        transform: "none",

        clipPath: "none",
      });

      whiteCanvas.style.setProperty("-webkit-clip-path", "none");
    }

    /* =====================================
       STABLE PROFILE CONTENT
    ===================================== */

    const profile = copy.querySelector<HTMLElement>(".founder-profile");

    if (profile) {
      Object.assign(profile.style, {
        visibility: "visible",

        opacity: "1",

        transform: "none",

        clipPath: "none",

        pointerEvents: "none",
      });

      profile.style.setProperty("-webkit-clip-path", "none");
    }

    /* =====================================
       PORTRAIT BACKDROP

       Preserve the original pale
       blue portrait panel.
    ===================================== */

    const photoPanel = copy.querySelector<HTMLElement>(".founder-photo-panel");

    if (photoPanel) {
      photoPanel.style.setProperty("opacity", "1");

      photoPanel.style.setProperty("visibility", "visible");
    }

    /* =====================================
       PORTRAIT IMAGE

       Remove temporary entrance zoom
       from the outgoing profile copy.

       Do not change its responsive
       size or original profile location.
    ===================================== */

    const portrait = copy.querySelector<HTMLElement>(".founder-portrait-image");

    if (portrait) {
      Object.assign(portrait.style, {
        opacity: "1",

        visibility: "visible",

        transform: "none",

        translate: "none",

        scale: "none",

        rotate: "none",

        willChange: "auto",
      });
    }
  }

  /* =======================================
     CAPTURE OUTGOING PROFILE

     Called by scroll-controller.ts
     at the completed Our Vision stop.

     Capture only once per transition.
  ======================================= */

  function capture(element: HTMLElement) {
    removeSnapshot();

    const isFounderProfile = element.matches(".founder-stage");

    /* =====================================
       CAPTURE ORIGINAL GRADIENT
    ===================================== */

    const darkCanvas = element.querySelector<HTMLElement>(
      ".founder-dark-canvas",
    );

    const backgroundStyles = getComputedStyle(darkCanvas ?? element);

    const coverBackgroundImage = backgroundStyles.backgroundImage;

    const coverBackgroundColor = backgroundStyles.backgroundColor;

    /* =====================================
       CREATE ISOLATED VISUAL LAYER
    ===================================== */

    const wrapper = document.createElement("div");

    wrapper.className = "ayush-reverse-visual";

    wrapper.setAttribute("aria-hidden", "true");

    wrapper.inert = true;

    Object.assign(wrapper.style, {
      position: "absolute",

      inset: "0",

      width: "100%",

      height: "100%",

      minWidth: "0",

      minHeight: "0",

      overflow: "hidden",

      isolation: "isolate",

      pointerEvents: "none",

      visibility: "hidden",

      opacity: "1",

      transformOrigin: "center center",

      willChange: "transform",

      backfaceVisibility: "hidden",

      background: isFounderProfile
        ? "#ffffff"
        : getComputedStyle(element).backgroundColor,
    });

    wrapper.style.setProperty("-webkit-backface-visibility", "hidden");

    /* =====================================
       CLONE EXISTING COMPOSITION

       No additional image asset or
       component is required.
    ===================================== */

    const copy = element.cloneNode(true) as HTMLElement;

    sanitizeSnapshot(copy);

    /* =====================================
       NORMALIZE ROOT GEOMETRY

       The wrapper controls movement.

       The cloned profile itself must
       remain fixed within the wrapper.
    ===================================== */

    Object.assign(copy.style, {
      position: "absolute",

      inset: "0",

      width: "100%",

      height: "100%",

      minWidth: "0",

      minHeight: "0",

      maxHeight: "none",

      margin: "0",

      visibility: "visible",

      opacity: "1",

      overflow: "hidden",

      transform: "none",

      translate: "none",

      scale: "none",

      rotate: "none",

      transformOrigin: "center center",

      clipPath: "none",

      pointerEvents: "none",

      zIndex: "0",

      willChange: "auto",
    });

    copy.style.setProperty("-webkit-clip-path", "none");

    /* =====================================
       FREEZE THE COMPLETED OUR VISION
       COMPOSITION
    ===================================== */

    if (isFounderProfile) {
      freezeFounderProfile(copy);
    }

    /* =====================================
       MOUNT TEMPORARY OUTGOING CANVAS

       Mounted in the same section
       coordinate system as the real
       founder stage.
    ===================================== */

    wrapper.appendChild(copy);

    section.appendChild(wrapper);

    snapshot = {
      element: wrapper,

      founderProfile: isFounderProfile,

      coverBackgroundImage,

      coverBackgroundColor,
    };
  }

  /* =======================================
     MOVE OUTGOING PROFILE

     The complete Our Vision page
     moves downward as one canvas.

     No separate portrait movement.
     No reverse white-canvas split.
     No independent opacity timeline.
  ======================================= */

  function moveSnapshot(
    transform: string,

    zIndex: number,
  ) {
    if (!snapshot) {
      return;
    }

    const element = snapshot.element;

    element.style.transform = transform;

    element.style.zIndex = String(zIndex);

    element.style.visibility = "visible";

    element.style.opacity = "1";
  }

  /* =======================================
     COMPLETE REVERSE CLEANUP

     Executed when the transition ends
     or the controller is destroyed.

     Restore every original style and
     remove the temporary profile.
  ======================================= */

  function clear() {
    restoreFrame();

    removeSnapshot();
  }

  /* =======================================
     PUBLIC REVERSE CONTROLLER API

     Existing scroll-controller.ts
     compatibility preserved.
  ======================================= */

  return {
    set,

    disable,

    panel,

    restoreFrame,

    capture,

    moveSnapshot,

    removeSnapshot,

    clear,

    destroy: clear,
  };
}
