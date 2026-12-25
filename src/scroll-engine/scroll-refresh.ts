import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   GLOBAL SCROLLTRIGGER STABILITY

   Prevents mobile/tablet URL bar show/hide
   from triggering destructive mid-scroll
   recalculations and animation jumps.
========================================= */

ScrollTrigger.config({
  ignoreMobileResize: true,
});

const REFRESH_DEBOUNCE_MS = 140;

let refreshTimer: number | null = null;
let refreshFrame = 0;

function executeRefresh() {
  refreshFrame = 0;

  if (document.visibilityState === "hidden") return;

  if (document.documentElement.classList.contains("is-loading")) return;

  ScrollTrigger.refresh();
}

export function scheduleScrollRefresh(): void {
  if (typeof window === "undefined") return;

  if (document.visibilityState === "hidden") return;

  if (document.documentElement.classList.contains("is-loading")) return;

  if (refreshTimer !== null) {
    window.clearTimeout(refreshTimer);
  }

  refreshTimer = window.setTimeout(() => {
    refreshTimer = null;

    if (refreshFrame) {
      window.cancelAnimationFrame(refreshFrame);
    }

    refreshFrame = window.requestAnimationFrame(() => {
      refreshFrame = window.requestAnimationFrame(executeRefresh);
    });
  }, REFRESH_DEBOUNCE_MS);
}

export function cancelScheduledScrollRefresh(): void {
  if (typeof window === "undefined") return;

  if (refreshTimer !== null) {
    window.clearTimeout(refreshTimer);
    refreshTimer = null;
  }

  if (refreshFrame) {
    window.cancelAnimationFrame(refreshFrame);
    refreshFrame = 0;
  }
}
