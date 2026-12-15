import gsap from "gsap";

/* All values are normalized against the master scroll segment. */
export const QUIET_LUXURY_MOTION = [
  { name: "Magnetic Canvas", duration: 1.3, ease: "power2.inOut" },
  { name: "Typographic Handoff", duration: 1.2, ease: "none" },
  { name: "Swiss Panel Grid", duration: 1.4, ease: "power2.inOut" },
  { name: "Depth Exchange", duration: 1.5, ease: "power2.inOut" },
  { name: "Chromatic Wash", duration: 1.4, ease: "power2.inOut" },
  { name: "Shared Portrait", duration: 1.4, ease: "power2.inOut" },
  { name: "Paper Unstack", duration: 1.3, ease: "power2.inOut" },
  { name: "Velocity Layers", duration: 1.4, ease: "none" },
  { name: "Monumental Lock", duration: 1.8, ease: "power3.inOut" },
] as const;

const clamp = gsap.utils.clamp(0, 1);
const ease = gsap.parseEase("power2.inOut");

export function swissPanelMask(value: number, columns = 6) {
  const p = clamp(value);
  if (p >= 1) return "none";
  const count = Math.max(2, Math.floor(columns));
  const stagger = 0.045;
  const span = 1 - (count - 1) * stagger;
  const points: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = ease(clamp((p - i * stagger) / span));
    const y = (100 * (1 - t)).toFixed(4);
    points.push(`${100 * i / count}% ${y}%`, `${100 * (i + 1) / count}% ${y}%`);
  }
  points.push("100% 100%", "0% 100%");
  return `polygon(${points.join(", ")})`;
}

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
