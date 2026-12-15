import gsap from "gsap";

/** Shared master scroll segment. No independent ScrollTrigger or scroll listener. */
export const FOOTER_MOTION = {
  forwardDuration: 1.8,
  reverseDuration: 1.8,
  ease: "power3.inOut",
  depth: 5, // 5% overlap; the header enters first instead of being hidden.
  clientTravel: -12,
  clientScale: 0.965,
};

export function initializeFooterMotion(
  footer: HTMLElement,
  outgoing: HTMLElement,
  clientContent: HTMLElement,
) {
  const canvas = footer.querySelector<HTMLElement>(".monumental-footer-curtain");
  const wordmark = footer.querySelector<HTMLElement>(".monumental-footer-wordmark");
  const subtitle = footer.querySelector<HTMLElement>(".monumental-footer-subtitle");
  const originalFooterInert = footer.inert;
  const originalOutgoingInert = outgoing.inert;
  const originalState = footer.getAttribute("data-footer-state");
  const originalPointerEvents = outgoing.style.pointerEvents;
  if (!canvas || !wordmark || !subtitle) {
    return { render: (_value: number) => {}, destroy: () => {} };
  }

  let timeline!: gsap.core.Timeline;
  const context = gsap.context(() => {
    timeline = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    // Full-size outgoing canvas covers the blue layer at every intermediate frame.
    // Only these parents are animated; the client carousel keeps its own ticker.
    timeline.fromTo(outgoing, { yPercent: 0 }, { yPercent: -100, duration: 1 }, 0);
    timeline.fromTo(clientContent, { yPercent: 0, scale: 1 }, {
      yPercent: FOOTER_MOTION.clientTravel,
      scale: FOOTER_MOTION.clientScale,
      duration: 1,
    }, 0);
    // The incoming canvas follows the outgoing seam, with a small overlap.
    // Its top and headline enter first; no giant negative offset or blank gap.
    timeline.fromTo(canvas, { y: () => footer.clientHeight * (1 - FOOTER_MOTION.depth / 100) }, {
      y: 0, duration: 1,
    }, 0);
    timeline.fromTo(wordmark, { yPercent: 105 }, {
      yPercent: 0, duration: 0.67, ease: "power2.out",
    }, 0.24);
    timeline.fromTo(subtitle, { yPercent: 105 }, {
      yPercent: 0, duration: 0.48, ease: "power2.out",
    }, 0.52);
  });

  let lastState = "";
  let lastHeight = footer.clientHeight;
  function render(value: number) {
    const p = gsap.utils.clamp(0, 1, value);
    const state = p <= 0 ? "hidden" : p >= 1 ? "active" : "transitioning";
    if (footer.clientHeight !== lastHeight) {
      lastHeight = footer.clientHeight;
      timeline.invalidate();
    }
    timeline.progress(p, true);
    if (state === lastState) return;
    lastState = state;
    footer.dataset.footerState = state;
    footer.inert = state !== "active";
    outgoing.inert = state !== "hidden" || originalOutgoingInert;
    outgoing.style.pointerEvents = state === "hidden" ? originalPointerEvents : "none";
    // Reset internal footer scroll on departure so the next reveal starts at the top.
    if (state === "hidden") footer.scrollTop = 0;
  }

  render(0);
  return {
    render,
    destroy() {
      context.revert();
      footer.inert = originalFooterInert;
      outgoing.inert = originalOutgoingInert;
      outgoing.style.pointerEvents = originalPointerEvents;
      if (originalState === null) footer.removeAttribute("data-footer-state");
      else footer.setAttribute("data-footer-state", originalState);
    },
  };
}
