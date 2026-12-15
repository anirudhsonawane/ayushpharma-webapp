import gsap from "gsap";
import type { ExchangeConfig, SavedStyle } from "./scroll-types";

/* All values are normalized against the master scroll segment. */

const clamp = gsap.utils.clamp(0, 1);
export function depthExchange(value: number) {
  const p = clamp(value);
  return {
    outgoing: `translate3d(0, ${-8 * p}%, 0) scale(${1 - 0.045 * p})`,
    incoming: `translate3d(0, ${100 * (1 - p)}%, 0)`,
  };
}

export function paperUnstack(value: number) {
  const p = clamp(value);
  return `translate3d(0, ${-100 * p}%, 0)`;
}

/* A single decorative wash, not another scroll controller. */
export function initializeChromaticWash(section: HTMLElement) {
  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  overlay.className = "quiet-luxury-wash";
  Object.assign(overlay.style, {
    position: "absolute",
    inset: "0",
    zIndex: "7",
    pointerEvents: "none",
    background: "#102f80",
    opacity: "0",
    visibility: "hidden",
  });
  section.appendChild(overlay);
  const setOpacity = gsap.quickSetter(overlay, "opacity");
  function render(value: number) {
    const p = clamp(value);
    const opacity = 0.46 * Math.sin(Math.PI * p) ** 2;
    overlay.style.visibility = p > 0 && p < 1 ? "visible" : "hidden";
    setOpacity(opacity);
  }
  return { render, destroy: () => overlay.remove() };
}

/* Keep the same stagger, travel and phase as Services -> Why Choose Us. */
function createStyleScope() {
  const originals = new Map<HTMLElement, Map<string, SavedStyle>>();

  function set(element: HTMLElement, property: string, value: string) {
    let styles = originals.get(element);
    if (!styles) {
      styles = new Map();
      originals.set(element, styles);
    }
    if (!styles.has(property)) {
      styles.set(property, {
        value: element.style.getPropertyValue(property),
        priority: element.style.getPropertyPriority(property),
      });
    }
    element.style.setProperty(property, value);
  }

  function restore() {
    originals.forEach((styles, element) => {
      styles.forEach(({ value, priority }, property) => {
        if (value) element.style.setProperty(property, value, priority);
        else element.style.removeProperty(property);
      });
    });
    originals.clear();
  }

  return { set, restore };
}

export function initializeAboutServicesExchange(
  stage: HTMLElement,
  heading: HTMLElement,
  config: ExchangeConfig,
) {
  const scope = createStyleScope();
  const layers = Array.from(
    stage.querySelectorAll<HTMLElement>(
      ".about-expansion-line, .about-expansion-information",
    ),
  );
  const phase = (p: number, start: number, end: number) => {
    const t = clamp((p - start) / Math.max(0.00001, end - start));
    return t * t * (3 - 2 * t);
  };

  function exit(element: HTMLElement, p: number, travel: number) {
    // Independent translate preserves existing GSAP/CSS transforms.
    scope.set(element, "translate", `0 ${-travel * p}%`);
    scope.set(element, "opacity", String(1 - p));
    scope.set(element, "will-change", "translate, opacity");
  }

  function render(value: number) {
    const p = clamp(value);
    if (p <= 0.00001 || p >= 0.99999) {
      scope.restore();
      return;
    }
    exit(
      heading,
      phase(p, config.heading.start, config.heading.end),
      config.heading.travel,
    );
    layers.forEach((layer, index) => {
      const start = config.cards.start + index * config.cards.stagger;
      exit(
        layer,
        phase(p, start, start + config.cards.duration),
        config.cards.travel,
      );
    });
  }

  return { render, destroy: scope.restore };
}

/* Center-out profile opening, driven by the existing shared-portrait timeline. */
export function initializeFounderSplit(section: HTMLElement) {
  const scope = createStyleScope();
  const targets = section.querySelectorAll<HTMLElement>(
    ".founder-white-canvas, .founder-profile",
  );
  const split =
    "inset(0% calc((1 - var(--founder-wipe)) * 50%) 0% calc((1 - var(--founder-wipe)) * 50%))";
  targets.forEach((element) => {
    scope.set(element, "clip-path", split);
    scope.set(element, "-webkit-clip-path", split);
  });
  const panel = section.querySelector<HTMLElement>(".founder-photo-panel");
  if (panel) {
    scope.set(
      panel,
      "opacity",
      "calc(var(--founder-panel) * var(--founder-wipe))",
    );
  }
  return { destroy: scope.restore };
}
