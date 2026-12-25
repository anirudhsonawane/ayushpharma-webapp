import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let refreshFrame = 0;
let refreshQueued = false;

function executeRefresh() {
  refreshFrame = 0;
  refreshQueued = false;

  if (document.visibilityState === "hidden") return;

  ScrollTrigger.refresh();
}

export function scheduleScrollRefresh(): void {
  if (typeof window === "undefined") return;

  if (document.visibilityState === "hidden") return;

  if (refreshQueued) return;

  refreshQueued = true;

  refreshFrame = window.requestAnimationFrame(() => {
    refreshFrame = window.requestAnimationFrame(executeRefresh);
  });
}

export function cancelScheduledScrollRefresh(): void {
  if (typeof window === "undefined") return;

  if (refreshFrame) {
    window.cancelAnimationFrame(refreshFrame);
  }

  refreshFrame = 0;
  refreshQueued = false;
}
