import { useLayoutEffect, useRef } from "react";

import { createPortal } from "react-dom";

import "./custom-cursor.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   GLOBAL CUSTOM CURSOR

   MAGNETIC DOT

   Native pointer preserved.
   Smooth exponential interpolation.
   Independent of page scroll animations.
========================================= */

/* =========================================
   MASTER CURSOR MOTION CONFIGURATION
========================================= */

export const CUSTOM_CURSOR_MOTION = {
  /*
   * Exponential following time constant.
   *
   * Lower value = faster cursor.
   * Higher value = more trailing movement.
   */

  followTime: 0.09,

  /*
   * Stop rendering when the cursor
   * has reached the pointer.
   */

  settleDistance: 0.12,

  /*
   * Prevent large animation jumps
   * when the browser becomes inactive.
   */

  maximumDelta: 0.05,
} as const;

/* =========================================
   CURSOR POSITION TYPE
========================================= */

interface CursorPosition {
  x: number;
  y: number;
}

/* =========================================
   GLOBAL CURSOR COMPONENT
========================================= */

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const cursor = cursorRef.current;

    if (!cursor) {
      return;
    }

    const config = CUSTOM_CURSOR_MOTION;

    const html = document.documentElement;

    /* =====================================
       DEVICE DETECTION
    ===================================== */

    const pointerMedia = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    );

    const reducedMotionMedia = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    /* =====================================
       INTERNAL CURSOR STATE
    ===================================== */

    const current: CursorPosition = {
      x: 0,
      y: 0,
    };

    const target: CursorPosition = {
      x: 0,
      y: 0,
    };

    let visible = false;

    let animationFrame = 0;

    let previousTime = 0;

    let disposed = false;

    cursor.dataset.visible = "false";

    /* =====================================
       CHECK BLOCKED STATES

       Disable the cursor during:

       1. Homepage preloader.
       2. Contact route transition.
       3. Browser tab inactivity.
       4. Unsupported pointer devices.
    ===================================== */

    function isCursorBlocked() {
      return (
        !pointerMedia.matches ||
        document.hidden ||
        html.classList.contains("is-loading") ||
        Boolean(document.querySelector('.ctc-transition[data-active="true"]'))
      );
    }

    /* =====================================
       RENDER CURSOR POSITION

       GPU-friendly translation.

       The inner dot handles its own
       centering and visibility.
    ===================================== */

    function renderPosition() {
      cursor!.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
    }

    /* =====================================
       STOP ANIMATION FRAME
    ===================================== */

    function stopAnimation() {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      animationFrame = 0;

      previousTime = 0;
    }

    /* =====================================
       SHOW CURSOR
    ===================================== */

    function showCursor() {
      visible = true;

      cursor!.dataset.visible = "true";
    }

    /* =====================================
       HIDE CURSOR
    ===================================== */

    function hideCursor() {
      visible = false;

      cursor!.dataset.visible = "false";

      stopAnimation();
    }

    /* =====================================
       FRAME-INDEPENDENT SMOOTH FOLLOW

       Exponential interpolation.

       Unlike a fixed lerp factor, this
       maintains consistent motion across
       60Hz and high-refresh-rate displays.
    ===================================== */

    function animate(timestamp: number) {
      animationFrame = 0;

      if (disposed || !visible) {
        previousTime = 0;

        return;
      }

      const delta = previousTime
        ? Math.min(
            (timestamp - previousTime) / 1000,

            config.maximumDelta,
          )
        : 1 / 60;

      previousTime = timestamp;

      /*
       * Reduced-motion users receive
       * immediate pointer tracking.
       */

      const interpolation = reducedMotionMedia.matches
        ? 1
        : 1 - Math.exp(-delta / config.followTime);

      /* Smooth horizontal movement. */

      current.x += (target.x - current.x) * interpolation;

      /* Smooth vertical movement. */

      current.y += (target.y - current.y) * interpolation;

      /* ===================================
         DETERMINE SETTLED POSITION
      =================================== */

      const distance = Math.hypot(
        target.x - current.x,

        target.y - current.y,
      );

      const settled = distance <= config.settleDistance;

      if (settled) {
        current.x = target.x;

        current.y = target.y;
      }

      renderPosition();

      /* ===================================
         CONTINUE ONLY WHILE MOVING

         No permanent animation loop.
         No unnecessary idle rendering.
      =================================== */

      if (!settled) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        previousTime = 0;
      }
    }

    /* =====================================
       START ANIMATION
    ===================================== */

    function startAnimation() {
      if (animationFrame || disposed || !visible) {
        return;
      }

      animationFrame = requestAnimationFrame(animate);
    }

    /* =====================================
       MASTER POINTER MOVEMENT

       Uses viewport-relative coordinates.

       Works with fixed elements, portals,
       transformed sections and smooth
       scrolling without coordinate drift.
    ===================================== */

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse" || isCursorBlocked()) {
        hideCursor();

        return;
      }

      target.x = event.clientX;

      target.y = event.clientY;

      /* ===================================
         INITIAL CURSOR APPEARANCE

         Appear directly at the pointer.

         Prevent the cursor flying in
         from a previous position.
      =================================== */

      if (!visible) {
        current.x = target.x;

        current.y = target.y;

        renderPosition();

        showCursor();

        return;
      }

      /* ===================================
         REDUCED MOTION
      =================================== */

      if (reducedMotionMedia.matches) {
        stopAnimation();

        current.x = target.x;

        current.y = target.y;

        renderPosition();

        return;
      }

      /* ===================================
         SMOOTH SUBSEQUENT MOVEMENT
      =================================== */

      startAnimation();
    }

    /* =====================================
       POINTER LEAVES BROWSER VIEWPORT
    ===================================== */

    function handlePointerOut(event: PointerEvent) {
      if (event.relatedTarget === null) {
        hideCursor();
      }
    }

    /* =====================================
       KEYBOARD NAVIGATION

       Hide the decorative cursor when
       switching to keyboard navigation.
    ===================================== */

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Tab") {
        hideCursor();
      }
    }

    /* =====================================
       VISIBILITY CHANGE
    ===================================== */

    function handleVisibilityChange() {
      if (document.hidden) {
        hideCursor();
      }
    }

    /* =====================================
       DEVICE AND MOTION PREFERENCE CHANGE
    ===================================== */

    function handlePreferenceChange() {
      hideCursor();
    }

    /* =====================================
       ROUTE AND PRELOADER OBSERVER

       Immediately hide the cursor when
       an overlay becomes active, even
       if the mouse remains stationary.
    ===================================== */

    const visibilityObserver = new MutationObserver(() => {
      if (isCursorBlocked()) {
        hideCursor();
      }
    });

    visibilityObserver.observe(html, {
      attributes: true,

      attributeFilter: ["class"],
    });

    const curtain = document.querySelector<HTMLElement>(".ctc-transition");

    if (curtain) {
      visibilityObserver.observe(curtain, {
        attributes: true,

        attributeFilter: ["data-active"],
      });
    }

    /* =====================================
       GLOBAL EVENT REGISTRATION

       Capture-phase pointer tracking
       works across existing components
       and React portals.
    ===================================== */

    window.addEventListener("pointermove", handlePointerMove, {
      capture: true,

      passive: true,
    });

    window.addEventListener("pointerout", handlePointerOut, true);

    window.addEventListener("pointercancel", hideCursor);

    window.addEventListener("keydown", handleKeyDown);

    window.addEventListener("blur", hideCursor);

    window.addEventListener("resize", hideCursor, { passive: true });

    document.addEventListener("visibilitychange", handleVisibilityChange);

    pointerMedia.addEventListener("change", handlePreferenceChange);

    reducedMotionMedia.addEventListener("change", handlePreferenceChange);

    /* =====================================
       CLEANUP

       Remove all listeners, observers
       and pending animation frames.
    ===================================== */

    return () => {
      disposed = true;

      hideCursor();

      visibilityObserver.disconnect();

      window.removeEventListener("pointermove", handlePointerMove, true);

      window.removeEventListener("pointerout", handlePointerOut, true);

      window.removeEventListener("pointercancel", hideCursor);

      window.removeEventListener("keydown", handleKeyDown);

      window.removeEventListener("blur", hideCursor);

      window.removeEventListener("resize", hideCursor);

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      pointerMedia.removeEventListener("change", handlePreferenceChange);

      reducedMotionMedia.removeEventListener("change", handlePreferenceChange);
    };
  }, []);

  /* =======================================
     GLOBAL CURSOR PORTAL

     Render directly inside document.body.

     Avoid clipping and transformed
     coordinate systems from GSAP sections.

     Remains available on the contact page
     even when the homepage root is inert.
  ======================================= */

  return createPortal(
    <div
      ref={cursorRef}
      className="ape-global-cursor"
      data-visible="false"
      aria-hidden="true"
    >
      <span className="ape-global-cursor-dot" />
    </div>,

    document.body,
  );
}
