/* Direction-specific visual layer for the existing GSAP master controller.
   No new timeline, scroll listener, pin, or ScrollTrigger. */

import type { SavedStyle } from "./scroll-types";

export function createReverseDepthExchange(section: HTMLElement) {
  const originals = new Map<HTMLElement, Map<string, SavedStyle>>();
  const inertStates = new Map<HTMLElement, boolean>();
  let snapshot: HTMLElement | null = null;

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
    element.style.setProperty(property, value);
  }

  function disable(element: HTMLElement) {
    if (!inertStates.has(element)) inertStates.set(element, element.inert);
    element.inert = true;
  }

  function panel(element: HTMLElement, transform: string, zIndex: number) {
    set(element, "visibility", "visible");
    set(element, "opacity", "1");
    set(element, "transform", transform);
    set(element, "transform-origin", "center center");
    set(element, "clip-path", "none");
    set(element, "-webkit-clip-path", "none");
    set(element, "z-index", String(zIndex));
    set(element, "will-change", "transform");
    set(element, "pointer-events", "none");
    disable(element);
  }

  function restoreFrame() {
    originals.forEach((styles, element) => {
      styles.forEach(({ value, priority }, property) => {
        if (value) element.style.setProperty(property, value, priority);
        else element.style.removeProperty(property);
      });
    });
    originals.clear();
    inertStates.forEach((value, element) => { element.inert = value; });
    inertStates.clear();
  }

  function removeSnapshot() {
    snapshot?.remove();
    snapshot = null;
  }

  function capture(element: HTMLElement) {
    removeSnapshot();
    const wrapper = document.createElement("div");
    wrapper.setAttribute("aria-hidden", "true");
    wrapper.inert = true;
    wrapper.className = "ayush-reverse-visual";
    Object.assign(wrapper.style, {
      position: "absolute", inset: "0", overflow: "hidden",
      pointerEvents: "none", willChange: "transform",
      background: getComputedStyle(element).backgroundColor,
    });
    const copy = element.cloneNode(true) as HTMLElement;
    copy.removeAttribute("id");
    copy.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
    copy.setAttribute("aria-hidden", "true");
    copy.inert = true;
    Object.assign(copy.style, {
      position: "absolute", inset: "0", width: "100%", height: "100%",
      minHeight: "0", visibility: "visible", pointerEvents: "none",
    });
    wrapper.appendChild(copy);
    section.appendChild(wrapper);
    snapshot = wrapper;
  }

  function moveSnapshot(transform: string, zIndex: number) {
    if (!snapshot) return;
    snapshot.style.transform = transform;
    snapshot.style.zIndex = String(zIndex);
  }

  function clear() {
    restoreFrame();
    removeSnapshot();
  }

  return { set, disable, panel, restoreFrame, capture, moveSnapshot,
    removeSnapshot, clear, destroy: clear };
}
