
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * AYUSH PHARMA & ENGINEERING
 *
 * GLOBAL SCROLL RUNTIME
 *
 * Responsibilities:
 * - Coalesce overlapping ScrollTrigger refresh requests.
 * - Recalculate trigger positions after genuine layout changes.
 * - Synchronise refreshes with fonts, images and viewport changes.
 * - Preserve native browser scrolling.
 *
 * This does not replace section timelines, scrub values,
 * animation durations, trigger positions or visual designs.
 */

type ScrollRuntimeState = {
  initialized: boolean;
  pendingFrame: number;
  resizeObserver: ResizeObserver | null;
  mutationObserver: MutationObserver | null;
  originalRefresh: typeof ScrollTrigger.refresh;
};

declare global {
  interface Window {
    __APE_SCROLL_RUNTIME__?: ScrollRuntimeState;
  }
}

const existingRuntime = window.__APE_SCROLL_RUNTIME__;

if (!existingRuntime?.initialized) {
  let pendingFrame = 0;
  let resizeObserver: ResizeObserver | null = null;
  let mutationObserver: MutationObserver | null = null;

  let refreshPending = false;
  let lastWidth = window.innerWidth;
  let lastHeight = window.innerHeight;

  const originalRefresh = ScrollTrigger.refresh.bind(ScrollTrigger);

  /**
   * One refresh per animation frame, regardless of how many
   * section controllers request one during the same frame.
   */
  const scheduleRefresh = () => {
    if (refreshPending || document.visibilityState === "hidden") {
      return;
    }

    refreshPending = true;

    pendingFrame = window.requestAnimationFrame(() => {
      pendingFrame = window.requestAnimationFrame(() => {
        refreshPending = false;

        if (document.visibilityState !== "hidden") {
          originalRefresh();
        }
      });
    });
  };

  /**
   * Route normal refresh requests through the shared scheduler.
   *
   * Existing section controllers can continue calling
   * ScrollTrigger.refresh() without requiring animation rewrites.
   */
  ScrollTrigger.refresh = (() => {
    return function coordinatedRefresh() {
      scheduleRefresh();
    };
  })() as typeof ScrollTrigger.refresh;

  /**
   * Observe real document geometry changes.
   *
   * Transforms and animated styles are intentionally not observed.
   * This prevents animation frames from continuously triggering
   * layout refreshes.
   */
  const observeLayout = () => {
    const website = document.getElementById("website");
    const root = document.getElementById("root");

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        scheduleRefresh();
      });

      if (website) resizeObserver.observe(website);
      if (root) resizeObserver.observe(root);
    }

    if (typeof MutationObserver !== "undefined" && root) {
      mutationObserver = new MutationObserver((mutations) => {
        const hasStructuralChange = mutations.some(
          (mutation) =>
            mutation.type === "childList" &&
            (mutation.addedNodes.length > 0 ||
              mutation.removedNodes.length > 0),
        );

        if (hasStructuralChange) {
          scheduleRefresh();
        }
      });

      mutationObserver.observe(root, {
        childList: true,
        subtree: true,
      });
    }
  };

  /**
   * Viewport changes.
   *
   * Keep mobile resize handling enabled so ScrollTrigger can
   * recalculate when the browser's visible viewport changes.
   */
  const handleResize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (width === lastWidth && height === lastHeight) {
      return;
    }

    lastWidth = width;
    lastHeight = height;

    scheduleRefresh();
  };

  /**
   * Image loading can change section heights.
   * Capture the event because image load events do not bubble.
   */
  const handleImageLoad = (event: Event) => {
    const target = event.target;

    if (target instanceof HTMLImageElement) {
      scheduleRefresh();
    }
  };

  /**
   * A background tab should not run unnecessary refresh work.
   */
  const handleVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      scheduleRefresh();
    }
  };

  /**
   * Application lifecycle events.
   */
  window.addEventListener("resize", handleResize, {
    passive: true,
  });

  window.addEventListener("orientationchange", scheduleRefresh, {
    passive: true,
  });

  window.addEventListener("pageshow", scheduleRefresh);

  window.addEventListener("intro:complete", scheduleRefresh);

  window.addEventListener("load", scheduleRefresh);

  document.addEventListener("visibilitychange", handleVisibilityChange);

  document.addEventListener("load", handleImageLoad, true);

  /**
   * Font loading changes text dimensions and can shift triggers.
   */
  if (document.fonts?.ready) {
    document.fonts.ready.then(scheduleRefresh).catch(() => {
      // Font loading failure must not interrupt scrolling.
    });
  }

  /**
   * Start observing after the initial React mount.
   */
  observeLayout();

  /**
   * Initial layout calculation.
   */
  scheduleRefresh();

  window.__APE_SCROLL_RUNTIME__ = {
    initialized: true,
    pendingFrame,
    resizeObserver,
    mutationObserver,
    originalRefresh,
  };
}
