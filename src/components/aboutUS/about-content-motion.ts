import gsap from "gsap";

export const ABOUT_EDITORIAL_MOTION = {
  startStop: 1,
  segmentWeight: 3.3,
  inactiveColor: "#7088a0",
  activeColor: "#0c2042",
  stagger: 0.75,
  firstReveal: [0.04, 0.36],
  inkReveal: [0.25, 0.58],
  secondReveal: [0.6, 0.92],
} as const;

const clamp = gsap.utils.clamp(0, 1);
const range = (p: number, start: number, end: number) =>
  clamp((p - start) / Math.max(0.00001, end - start));
const ink = gsap.utils.interpolate<string>(
  ABOUT_EDITORIAL_MOTION.inactiveColor,
  ABOUT_EDITORIAL_MOTION.activeColor,
);

export function initializeAboutContentMotion(
  stage: HTMLElement,
  _heading: HTMLElement,
) {
  const port = stage.querySelector<HTMLElement>(".about-editorial-scrollport");
  const panels = Array.from(
    stage.querySelectorAll<HTMLElement>(".about-editorial-panel"),
  );
  const statement = stage.querySelector<HTMLElement>("[data-about-ink]");
  const words = Array.from(
    stage.querySelectorAll<HTMLElement>(".about-ink-word"),
  );
  if (!port || !statement || panels.length !== 3) {
    return { render: (_value: number) => {}, destroy: () => {} };
  }
  const scrollport = port;
  const text = statement;
  const [first, second, third] = panels;
  const originalTop = scrollport.scrollTop;
  const originalAttribute = stage.hasAttribute("data-about-curtain");
  const originalInert = panels.map((panel) => panel.inert);
  const originalColors = words.map((word) => ({
    value: word.style.getPropertyValue("--ink-color"),
    priority: word.style.getPropertyPriority("--ink-color"),
  }));
  const desktop = window.matchMedia(
    "(min-width: 701px) and (min-height: 650px)",
  );
  const ctx = gsap.context(() => {}, stage);
  let curtain: gsap.core.Timeline | undefined;
  let mode: "curtain" | "flow" | undefined;
  let disposed = false;
  let lastWidth = -1;
  let lastHeight = -1;

  function resetCurtain() {
    curtain?.revert();
    curtain = undefined;
    panels.forEach((panel, index) => {
      panel.inert = originalInert[index];
    });
    stage.removeAttribute("data-about-curtain");
  }

  function layout(force = false) {
    const width = scrollport.clientWidth;
    const height = scrollport.clientHeight;
    if (!force && width === lastWidth && height === lastHeight) return;
    lastWidth = width;
    lastHeight = height;
    resetCurtain();
    // Never pin text that does not fit inside the available viewport.
    stage.toggleAttribute("data-about-curtain", desktop.matches && height > 0);
    const fits =
      desktop.matches &&
      height > 0 &&
      panels.every((panel) => panel.scrollHeight <= panel.clientHeight + 2);
    stage.toggleAttribute("data-about-curtain", fits);
    mode = fits ? "curtain" : "flow";
    if (!fits) return;
    scrollport.scrollTop = 0;
    ctx.add(() => {
      const config = ABOUT_EDITORIAL_MOTION;
      curtain = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      // A one-unit timeline keeps all phases expressed as scroll progress.
      curtain.to({ clock: 0 }, { clock: 1, duration: 1 }, 0);
      curtain.fromTo(
        second,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: config.firstReveal[1] - config.firstReveal[0],
          immediateRender: true,
        },
        config.firstReveal[0],
      );
      curtain.fromTo(
        third,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: config.secondReveal[1] - config.secondReveal[0],
          immediateRender: true,
        },
        config.secondReveal[0],
      );
    });
  }

  function render(value: number) {
    if (disposed) return;
    layout();
    const p = clamp(value);
    let reveal: number;
    if (mode === "curtain") {
      curtain?.progress(p);
      const a = range(p, ...ABOUT_EDITORIAL_MOTION.firstReveal);
      const b = range(p, ...ABOUT_EDITORIAL_MOTION.secondReveal);
      first.inert = originalInert[0] || a >= 0.5;
      second.inert = originalInert[1] || a < 0.5 || b >= 0.5;
      third.inert = originalInert[2] || b < 0.5;
      reveal = range(p, ...ABOUT_EDITORIAL_MOTION.inkReveal);
    } else {
      const height = Math.max(1, scrollport.clientHeight);
      const distance = Math.max(0, scrollport.scrollHeight - height);
      scrollport.scrollTop = distance * p;
      const top =
        text.getBoundingClientRect().top -
        scrollport.getBoundingClientRect().top +
        scrollport.scrollTop;
      reveal =
        p >= 1
          ? 1
          : range(
              scrollport.scrollTop,
              Math.max(0, top - height * 0.9),
              Math.max(1, top - height * 0.18),
            );
    }
    words.forEach((word, index) => {
      const stagger = ABOUT_EDITORIAL_MOTION.stagger;
      const offset = (index / Math.max(1, words.length - 1)) * stagger;
      const color = ink(clamp((reveal - offset) / (1 - stagger)));
      if (word.style.getPropertyValue("--ink-color") !== color)
        word.style.setProperty("--ink-color", color);
    });
  }

  let previous = 0;
  function update(value: number) {
    previous = value;
    render(value);
  }
  const relayout = () => {
    if (!disposed) {
      layout(true);
      render(previous);
    }
  };
  desktop.addEventListener("change", relayout);
  window.addEventListener("resize", relayout);
  void document.fonts.ready.then(relayout);
  update(0);

  return {
    render: update,
    destroy() {
      if (disposed) return;
      disposed = true;
      desktop.removeEventListener("change", relayout);
      window.removeEventListener("resize", relayout);
      resetCurtain();
      ctx.revert();
      stage.toggleAttribute("data-about-curtain", originalAttribute);
      scrollport.scrollTop = originalTop;
      words.forEach((word, index) => {
        const { value, priority } = originalColors[index];
        if (value) word.style.setProperty("--ink-color", value, priority);
        else word.style.removeProperty("--ink-color");
      });
    },
  };
}
