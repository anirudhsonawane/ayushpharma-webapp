import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect } from "react";
import type { RefObject } from "react";

import { scheduleScrollRefresh } from "../../scroll-engine/scroll-refresh";

gsap.registerPlugin(ScrollTrigger);

export const ABOUT_MOTION = {
  // Controlled smoothing keeps scrubbed motion proportional
  // across mouse wheel, trackpad and touch devices.
  scrub: 0.6,
  mobileScrub: 0.35,

  wordmark: {
    start: "top 96%",
    end: "top 20%",
    travel: 110,
    duration: 1.2,
    ease: "none",
  },

  headline: {
    start: "top 96%",
    end: "top 35%",
    travel: 100,
    duration: 0.85,
    stagger: 0.08,
    ease: "none",
  },

  label: {
    travel: 12,
    duration: 0.45,
    ease: "none",
  },

  paragraph: {
    start: "top 96%",
    end: "top 52%",
    travel: 85,
    duration: 1,
    ease: "none",
  },

  founder: {
    start: "top 96%",
    end: "top 32%",
    travel: 55,
    mobileTravel: 34,
    duration: 1.4,
    ease: "none",

    paper: {
      initialRotation: 10,
      initialScale: 0.96,
      initialTravel: 64,
      mobileTravel: 40,
      duration: 0.95,
      ease: "none",
    },

    portrait: {
      initialRotation: -10,
      initialScale: 0.97,
      duration: 1.2,
      delay: 0.2,
      ease: "none",
    },
  },

  details: {
    start: "top 95%",
    end: "top 58%",
    duration: 0.8,
    ease: "none",
  },

  image: {
    start: "top 96%",
    end: "top 22%",
    scale: 1.045,
    travel: 3,
    duration: 1.2,
    ease: "none",
  },
} as const;

const MASKS = {
  visible: "inset(0% 0% 0% 0%)",
  hiddenFromBottom: "inset(0% 0% 100% 0%)",
  hiddenFromRight: "inset(0% 100% 0% 0%)",
} as const;

function readNumericVariable(
  element: HTMLElement,
  property: string,
  fallback: number,
): number {
  const value = window.getComputedStyle(element).getPropertyValue(property);
  const numericValue = Number.parseFloat(value);

  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function createLayeredPortraitMotion(
  section: HTMLElement,
  founder: HTMLElement,
  isMobile: boolean,
  scrub: number,
) {
  const config = ABOUT_MOTION.founder;

  const paper = founder.querySelector<HTMLElement>(".ape-about-portrait-paper");

  const portrait = founder.querySelector<HTMLElement>(".ape-about-polaroid");

  if (!paper || !portrait) return;

  const paperRotation = () =>
    readNumericVariable(section, "--about-paper-rotation", isMobile ? 4 : 5);

  const portraitRotation = () =>
    readNumericVariable(
      section,
      "--about-polaroid-rotation",
      isMobile ? -2 : -3,
    );

  const paperOffsetX = () =>
    readNumericVariable(section, "--about-paper-offset-x", isMobile ? 3 : 5);

  const paperOffsetY = () =>
    readNumericVariable(section, "--about-paper-offset-y", isMobile ? 2 : 3);

  const timeline = gsap.timeline({
    scrollTrigger: {
      id: "ape-about-founder",
      trigger: founder,
      start: config.start,
      end: config.end,
      scrub,
      invalidateOnRefresh: true,
    },
  });

  timeline.fromTo(
    paper,
    {
      x: 0,
      y: isMobile ? config.paper.mobileTravel : config.paper.initialTravel,
      xPercent: 0,
      yPercent: 0,
      rotation: config.paper.initialRotation,
      scale: config.paper.initialScale,
      autoAlpha: 0,
      transformOrigin: "center center",
    },
    {
      x: 0,
      y: 0,
      xPercent: paperOffsetX,
      yPercent: paperOffsetY,
      rotation: paperRotation,
      scale: 1,
      autoAlpha: 1,
      duration: config.paper.duration,
      ease: config.paper.ease,
      force3D: true,
      immediateRender: true,
    },
    0,
  );

  timeline.fromTo(
    portrait,
    {
      x: 0,
      y: isMobile ? config.mobileTravel : config.travel,
      xPercent: 0,
      yPercent: 0,
      rotation: config.portrait.initialRotation,
      scale: config.portrait.initialScale,
      autoAlpha: 0,
      transformOrigin: "center center",
    },
    {
      x: 0,
      y: 0,
      xPercent: 0,
      yPercent: 0,
      rotation: portraitRotation,
      scale: 1,
      autoAlpha: 1,
      duration: config.portrait.duration,
      ease: config.portrait.ease,
      force3D: true,
      immediateRender: true,
    },
    config.portrait.delay,
  );

  return timeline;
}

export function useAboutMotion(sectionRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const config = ABOUT_MOTION;
    const media = gsap.matchMedia();

    let disposed = false;

    const scheduleRefresh = () => {
      if (disposed) return;
      scheduleScrollRefresh();
    };

    media.add(
      {
        desktop: "(min-width: 601px)",
        mobile: "(max-width: 600px)",
        reducedMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const conditions = context.conditions;

        if (conditions?.reducedMotion) return;

        const isMobile = Boolean(conditions?.mobile);
        const scrub = isMobile ? config.mobileScrub : config.scrub;

        const title = section.querySelector<HTMLElement>(".ape-about-title");

        const wordmark = section.querySelector<SVGSVGElement>(
          ".ape-about-wordmark",
        );

        const introduction = section.querySelector<HTMLElement>(
          ".ape-about-introduction",
        );

        const headlineLines = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-about-headline-line"),
        );

        const sectionLabel = section.querySelector<HTMLElement>(
          ".ape-about-section-label",
        );

        const paragraphs = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-about-paragraph-mask"),
        );

        const founder =
          section.querySelector<HTMLElement>(".ape-about-founder");

        const founderDetails = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-about-detail-row"),
        );

        const editorialFigure = section.querySelector<HTMLElement>(
          ".ape-about-editorial-image",
        );

        const editorialMask = section.querySelector<HTMLElement>(
          ".ape-about-editorial-image-mask",
        );

        const editorialPhoto = section.querySelector<HTMLImageElement>(
          ".ape-about-editorial-photo",
        );

        /* PHASE 01 — WORDMARK */

        if (title && wordmark) {
          gsap.fromTo(
            wordmark,
            {
              yPercent: config.wordmark.travel,
            },
            {
              yPercent: 0,
              duration: config.wordmark.duration,
              ease: config.wordmark.ease,
              force3D: true,
              scrollTrigger: {
                id: "ape-about-wordmark",
                trigger: section,
                start: config.wordmark.start,
                end: config.wordmark.end,
                scrub,
                invalidateOnRefresh: false,
              },
            },
          );
        }

        /* PHASE 02 — EDITORIAL HEADLINE */

        if (introduction && headlineLines.length) {
          const headlineTimeline = gsap.timeline({
            scrollTrigger: {
              id: "ape-about-headline",
              trigger: introduction,
              start: config.headline.start,
              end: config.headline.end,
              scrub,
              invalidateOnRefresh: false,
            },
          });

          if (sectionLabel) {
            headlineTimeline.fromTo(
              sectionLabel,
              {
                y: config.label.travel,
                clipPath: MASKS.hiddenFromBottom,
              },
              {
                y: 0,
                clipPath: MASKS.visible,
                duration: config.label.duration,
                ease: config.label.ease,
              },
              0,
            );
          }

          headlineTimeline.fromTo(
            headlineLines,
            {
              yPercent: config.headline.travel,
            },
            {
              yPercent: 0,
              duration: config.headline.duration,
              stagger: config.headline.stagger,
              ease: config.headline.ease,
              force3D: true,
            },
            0.04,
          );
        }

        /* PHASE 03 — COMPANY PARAGRAPHS */

        paragraphs.forEach((mask, index) => {
          const paragraph = mask.querySelector<HTMLElement>(
            ".ape-about-paragraph",
          );

          if (!paragraph) return;

          gsap.fromTo(
            paragraph,
            {
              yPercent: config.paragraph.travel,
            },
            {
              yPercent: 0,
              duration: config.paragraph.duration,
              ease: config.paragraph.ease,
              force3D: true,
              scrollTrigger: {
                id: `ape-about-paragraph-${index + 1}`,
                trigger: mask,
                start: config.paragraph.start,
                end: config.paragraph.end,
                scrub,
                invalidateOnRefresh: false,
              },
            },
          );
        });

        /* PHASE 04 — LAYERED FOUNDER PORTRAIT */

        if (founder) {
          createLayeredPortraitMotion(section, founder, isMobile, scrub);
        }

        /* PHASE 05 — FOUNDER DETAILS */

        founderDetails.forEach((row, index) => {
          const value = row.querySelector<HTMLElement>(
            ".ape-about-detail-value",
          );

          if (!value) return;

          const detailTimeline = gsap.timeline({
            scrollTrigger: {
              id: `ape-about-founder-detail-${index + 1}`,
              trigger: row,
              start: config.details.start,
              end: config.details.end,
              scrub,
              invalidateOnRefresh: false,
            },
          });

          detailTimeline.fromTo(
            row,
            {
              clipPath: MASKS.hiddenFromRight,
            },
            {
              clipPath: MASKS.visible,
              duration: config.details.duration,
              ease: config.details.ease,
            },
            0,
          );

          detailTimeline.fromTo(
            value,
            {
              clipPath: MASKS.hiddenFromRight,
            },
            {
              clipPath: MASKS.visible,
              duration: config.details.duration,
              ease: config.details.ease,
            },
            0.08,
          );
        });

        /* PHASE 06 — OPTIONAL EDITORIAL IMAGE */

        if (editorialFigure && editorialMask && editorialPhoto) {
          const imageTimeline = gsap.timeline({
            scrollTrigger: {
              id: "ape-about-editorial-image",
              trigger: editorialFigure,
              start: config.image.start,
              end: config.image.end,
              scrub,
              invalidateOnRefresh: false,
            },
          });

          imageTimeline.fromTo(
            editorialMask,
            {
              clipPath: MASKS.hiddenFromBottom,
            },
            {
              clipPath: MASKS.visible,
              duration: config.image.duration,
              ease: config.image.ease,
            },
            0,
          );

          imageTimeline.fromTo(
            editorialPhoto,
            {
              scale: config.image.scale,
              yPercent: -config.image.travel,
            },
            {
              scale: 1,
              yPercent: 0,
              duration: config.image.duration,
              ease: config.image.ease,
              force3D: true,
            },
            0,
          );
        }
      },
      section,
    );

    window.addEventListener("intro:complete", scheduleRefresh);
    window.addEventListener("pageshow", scheduleRefresh);

    if ("fonts" in document) {
      void document.fonts.ready.then(scheduleRefresh);
    }

    scheduleRefresh();

    return () => {
      disposed = true;

      window.removeEventListener("intro:complete", scheduleRefresh);

      window.removeEventListener("pageshow", scheduleRefresh);

      media.revert();
    };
  }, [sectionRef]);
}
