import gsap from "gsap";

/* ========================================
   ABOUT US — TYPOGRAPHIC CONTINUUM
======================================== */

export const ABOUT_EDITORIAL_MOTION = {
  startStop: 1,

  segmentWeight: 2,

  inactiveColor: "#7088a0",

  activeColor: "#0c2042",

  stagger: 0.75,
} as const;

const clamp = gsap.utils.clamp(0, 1);

const ink = gsap.utils.interpolate<string>(
  ABOUT_EDITORIAL_MOTION.inactiveColor,
  ABOUT_EDITORIAL_MOTION.activeColor,
);

/* ========================================
   CONTINUOUS ABOUT US RENDERER
======================================== */

export function initializeAboutContentMotion(
  stage: HTMLElement,
  _heading: HTMLElement,
) {
  const port = stage.querySelector<HTMLElement>(".about-editorial-scrollport");

  const statement = stage.querySelector<HTMLElement>("[data-about-ink]");

  const words = Array.from(
    stage.querySelectorAll<HTMLElement>(".about-ink-word"),
  );

  if (!port || !statement) {
    return {
      render: (_value: number) => {},

      destroy: () => {},
    };
  }

  const scrollport = port;
  const text = statement;

  const originalTop = scrollport.scrollTop;

  const originalStyles = words.map((word) => ({
    value: word.style.getPropertyValue("--ink-color"),

    priority: word.style.getPropertyPriority("--ink-color"),
  }));

  let destroyed = false;

  /* ======================================
     SCROLL-LINKED WORD REVEAL
  ====================================== */

  function render(value: number) {
    if (destroyed) return;

    const progress = clamp(value);

    const height = Math.max(1, scrollport.clientHeight);

    const distance = Math.max(0, scrollport.scrollHeight - height);

    const target = distance * progress;

    if (Math.abs(scrollport.scrollTop - target) > 0.5) {
      scrollport.scrollTop = target;
    }

    /* Determine actual statement position */

    const top =
      text.getBoundingClientRect().top -
      scrollport.getBoundingClientRect().top +
      scrollport.scrollTop;

    const start = Math.max(0, Math.min(distance, top - height * 0.9));

    const end = Math.max(
      start + 1,

      Math.min(
        distance,

        top + text.offsetHeight * 0.3 - height * 0.2,
      ),
    );

    const reveal = progress >= 1 ? 1 : clamp((target - start) / (end - start));

    const stagger = ABOUT_EDITORIAL_MOTION.stagger;

    /* Individual word interpolation */

    words.forEach((word, index) => {
      const offset = (index / Math.max(1, words.length - 1)) * stagger;

      const local = clamp((reveal - offset) / (1 - stagger));

      const color = ink(local);

      if (word.style.getPropertyValue("--ink-color") !== color) {
        word.style.setProperty("--ink-color", color);
      }
    });
  }

  /* ======================================
     CLEANUP
  ====================================== */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    scrollport.scrollTop = originalTop;

    words.forEach((word, index) => {
      const { value, priority } = originalStyles[index];

      if (value) {
        word.style.setProperty("--ink-color", value, priority);
      } else {
        word.style.removeProperty("--ink-color");
      }
    });
  }

  render(0);

  return {
    render,
    destroy,
  };
}
