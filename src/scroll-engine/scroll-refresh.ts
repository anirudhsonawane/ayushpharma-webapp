import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Shared ScrollTrigger refresh scheduler.
 *
 * Multiple sections can request a refresh during the same
 * frame. Only one refresh is executed after layout settles.
 *
 * This deliberately does not monkey-patch ScrollTrigger.refresh.
 */

let refreshFrame = 0;

export function scheduleScrollRefresh(): void {
  if (typeof window === "undefined") return;

  if (document.visibilityState === "hidden") return;

  if (refreshFrame !== 0) return;

  refreshFrame = window.requestAnimationFrame(() => {
    refreshFrame = window.requestAnimationFrame(() => {
      refreshFrame = 0;

      if (document.visibilityState !== "hidden") {
        ScrollTrigger.refresh();
      }
    });
  });
}
