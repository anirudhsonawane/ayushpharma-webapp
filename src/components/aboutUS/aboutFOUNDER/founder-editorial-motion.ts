import gsap from "gsap";

export const FOUNDER_EDITORIAL_MOTION = {
  startStop: 4,
  biographyStop: 5,
  endStop: 6,

  segmentWeight: 2.2,

  portraitScale: 1.06,

  inactiveColor: "#7088a0",
  activeColor: "#0c2042",

  wordStagger: 0.7,
} as const;

const clamp = gsap.utils.clamp(0, 1);

export function initializeFounderEditorialMotion(section: HTMLElement) {
  const port = section.querySelector<HTMLElement>(
    ".founder-editorial-scrollport",
  );

  const nameLines = Array.from(
    section.querySelectorAll<HTMLElement>(".fe-name-line"),
  );

  const portrait = section.querySelector<HTMLElement>(".fe-portrait-mask");

  const image = section.querySelector<HTMLImageElement>(
    ".fe-portrait-mask img",
  );

  const statement = section.querySelector<HTMLElement>("[data-founder-ink]");

  const words = Array.from(
    section.querySelectorAll<HTMLElement>(".fe-ink-word"),
  );

  if (!port || !portrait || !image || !statement) {
    return {
      render: (_entry: number, _biography: number) => {},

      destroy: () => {},
    };
  }

  const scrollport = port;
  const biographyStatement = statement;

  const originalTop = scrollport.scrollTop;

  let destroyed = false;

  const context = gsap.context(() => {}, section);

  const entrance = gsap.timeline({
    paused: true,
    defaults: {
      ease: "power2.inOut",
    },
  });

  const ink = gsap.timeline({
    paused: true,
  });

  context.add(() => {
    entrance
      .fromTo(
        nameLines,
        {
          yPercent: 110,
        },
        {
          yPercent: 0,
          duration: 0.7,
          stagger: 0.12,
        },
        0.05,
      )
      .fromTo(
        portrait,
        {
          clipPath: "inset(100% 0 0 0)",
        },
        {
          clipPath: "inset(0% 0 0 0)",
          duration: 0.9,
          ease: "power3.inOut",
        },
        0,
      )
      .fromTo(
        image,
        {
          scale: FOUNDER_EDITORIAL_MOTION.portraitScale,
        },
        {
          scale: 1,
          duration: 0.9,
        },
        0,
      );

    ink.fromTo(
      words,
      {
        color: FOUNDER_EDITORIAL_MOTION.inactiveColor,
      },
      {
        color: FOUNDER_EDITORIAL_MOTION.activeColor,
        duration: 0.3,
        stagger: {
          amount: FOUNDER_EDITORIAL_MOTION.wordStagger,
        },
        ease: "none",
      },
    );
  });

  function render(entryProgress: number, biographyProgress: number) {
    if (destroyed) return;

    /* GSAP ENTRY ANIMATION */

    entrance.progress(clamp(entryProgress));

    /* CONTINUOUS BIOGRAPHY SCROLL */

    const progress = clamp(biographyProgress);

    const height = Math.max(1, scrollport.clientHeight);

    const distance = Math.max(0, scrollport.scrollHeight - height);

    const target = distance * progress;

    if (Math.abs(scrollport.scrollTop - target) > 0.5) {
      scrollport.scrollTop = target;
    }

    /* SCROLL-DRIVEN SEQUENTIAL INK */

    const top =
      biographyStatement.getBoundingClientRect().top -
      scrollport.getBoundingClientRect().top +
      scrollport.scrollTop;

    const start = Math.max(0, Math.min(distance, top - height * 0.9));

    const end = Math.max(
      start + 1,

      Math.min(
        distance,
        top + biographyStatement.offsetHeight * 0.25 - height * 0.2,
      ),
    );

    const reveal = progress >= 1 ? 1 : clamp((target - start) / (end - start));

    ink.progress(reveal);
  }

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    context.revert();

    entrance.kill();
    ink.kill();

    scrollport.scrollTop = originalTop;
  }

  render(0, 0);

  return {
    render,
    destroy,
  };
}
