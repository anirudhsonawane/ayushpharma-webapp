import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect } from "react";
import type { RefObject } from "react";

import { scheduleScrollRefresh } from "../../scroll-engine/scroll-refresh";

gsap.registerPlugin(ScrollTrigger);

export const SERVICES_MOTION = {
  // Controlled smoothing for desktop and mobile.
  scrub: 0.45,
  mobileScrub: 0.3,

  wordmark: {
    start: "top 98%",
    end: "top 25%",
    travel: 115,
    duration: 1.4,
  },

  introduction: {
    start: "top 98%",
    end: "top 30%",
    travel: 110,
    duration: 0.8,
    stagger: 0.095,
  },

  service: {
    start: "top 98%",
    end: "top 10%",
    mobileEnd: "top 5%",
    duration: 1.8,
    travel: 115,
  },

  divider: {
    position: 0,
    duration: 0.55,
  },

  number: {
    position: 0.18,
    duration: 0.55,
  },

  heading: {
    position: 0.35,
    duration: 0.65,
    stagger: 0.095,
  },

  image: {
    position: 0.65,
    duration: 0.8,
    scale: 1.12,
  },

  details: {
    position: 1.05,
    duration: 0.525,
    stagger: 0.075,
  },
} as const;

const MASKS = {
  visible: "inset(0% 0% 0% 0%)",
  hiddenFromRight: "inset(0% 100% 0% 0%)",
} as const;

export function useServicesMotion(sectionRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const config = SERVICES_MOTION;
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

        /* PHASE 01 — MONUMENTAL WORDMARK */

        const title = section.querySelector<HTMLElement>(".ape-services-title");

        const wordmark = section.querySelector<SVGSVGElement>(
          ".ape-services-wordmark",
        );

        if (title && wordmark) {
          gsap.fromTo(
            wordmark,
            {
              yPercent: config.wordmark.travel,
            },
            {
              yPercent: 0,
              duration: config.wordmark.duration,
              ease: "power3.out",
              force3D: true,
              scrollTrigger: {
                id: "ape-services-wordmark",
                trigger: title,
                start: config.wordmark.start,
                end: config.wordmark.end,
                scrub,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        /* PHASE 02 — INTRODUCTION */

        const introduction = section.querySelector<HTMLElement>(
          ".ape-services-introduction",
        );

        if (introduction) {
          const introElements = Array.from(
            introduction.querySelectorAll<HTMLElement>(
              [
                ".ape-services-label",
                ".ape-services-intro-copy",
                ".ape-services-cta",
              ].join(","),
            ),
          );

          if (introElements.length) {
            gsap.fromTo(
              introElements,
              {
                yPercent: config.introduction.travel,
              },
              {
                yPercent: 0,
                duration: config.introduction.duration,
                stagger: config.introduction.stagger,
                ease: "power3.out",
                force3D: true,
                scrollTrigger: {
                  id: "ape-services-introduction",
                  trigger: introduction,
                  start: config.introduction.start,
                  end: config.introduction.end,
                  scrub,
                  invalidateOnRefresh: true,
                },
              },
            );
          }
        }

        /* PHASE 03 — SEQUENTIAL SERVICE REVEALS */

        const rows = Array.from(
          section.querySelectorAll<HTMLElement>(".ape-service-row"),
        );

        rows.forEach((row, index) => {
          const serviceNumber =
            row.querySelector<HTMLElement>(".ape-service-index");

          const headingLines = Array.from(
            row.querySelectorAll<HTMLElement>(".ape-service-heading-line"),
          );

          const imageMask = row.querySelector<HTMLElement>(
            ".ape-service-image-mask",
          );

          const image = row.querySelector<HTMLImageElement>(
            ".ape-service-image img",
          );

          const divider = row.querySelector<HTMLElement>(
            ".ape-service-divider",
          );

          const detailItems = Array.from(
            row.querySelectorAll<HTMLElement>(".ape-service-detail"),
          );

          /* INITIAL ANIMATION STATES */

          if (divider) {
            gsap.set(divider, {
              scaleX: 0,
              transformOrigin: "left center",
            });
          }

          if (serviceNumber) {
            gsap.set(serviceNumber, {
              yPercent: config.service.travel,
            });
          }

          if (headingLines.length) {
            gsap.set(headingLines, {
              yPercent: config.service.travel,
            });
          }

          if (imageMask) {
            gsap.set(imageMask, {
              clipPath: MASKS.hiddenFromRight,
            });
          }

          if (image) {
            gsap.set(image, {
              scale: config.image.scale,
              transformOrigin: "center center",
            });
          }

          if (detailItems.length) {
            gsap.set(detailItems, {
              yPercent: config.service.travel,
            });
          }

          const timeline = gsap.timeline({
            defaults: {
              ease: "power3.out",
            },

            scrollTrigger: {
              id: `ape-service-ink-${index + 1}`,
              trigger: row,
              start: config.service.start,
              end: isMobile ? config.service.mobileEnd : config.service.end,
              scrub,
              invalidateOnRefresh: true,
              markers: false,
            },
          });

          /* STAGE 01 — DIVIDER */

          if (divider) {
            timeline.to(
              divider,
              {
                scaleX: 1,
                duration: config.divider.duration,
                ease: "power2.inOut",
              },
              config.divider.position,
            );
          }

          /* STAGE 02 — NUMBER */

          if (serviceNumber) {
            timeline.to(
              serviceNumber,
              {
                yPercent: 0,
                duration: config.number.duration,
                ease: "power3.out",
                force3D: true,
              },
              config.number.position,
            );
          }

          /* STAGE 03 — HEADING */

          if (headingLines.length) {
            timeline.to(
              headingLines,
              {
                yPercent: 0,
                duration: config.heading.duration,
                stagger: config.heading.stagger,
                ease: "power3.out",
                force3D: true,
              },
              config.heading.position,
            );
          }

          /* STAGE 04 — IMAGE */

          if (imageMask) {
            timeline.to(
              imageMask,
              {
                clipPath: MASKS.visible,
                duration: config.image.duration,
                ease: "power3.inOut",
              },
              config.image.position,
            );
          }

          if (image) {
            timeline.to(
              image,
              {
                scale: 1,
                duration: config.image.duration,
                ease: "power2.out",
                force3D: true,
              },
              config.image.position,
            );
          }

          /* STAGE 05 — DETAILS */

          if (detailItems.length) {
            timeline.to(
              detailItems,
              {
                yPercent: 0,
                duration: config.details.duration,
                stagger: config.details.stagger,
                ease: "power3.out",
                force3D: true,
              },
              config.details.position,
            );
          }
        });
      },
      section,
    );

    /* LAYOUT REFRESH EVENTS */

    window.addEventListener("intro:complete", scheduleRefresh);

    window.addEventListener("pageshow", scheduleRefresh);

    if ("fonts" in document) {
      void document.fonts.ready.then(scheduleRefresh);
    }

    const images = Array.from(
      section.querySelectorAll<HTMLImageElement>("img"),
    );

    images.forEach((image) => {
      image.addEventListener("load", scheduleRefresh);
      image.addEventListener("error", scheduleRefresh);
    });

    scheduleRefresh();

    /* CLEANUP */

    return () => {
      disposed = true;

      window.removeEventListener("intro:complete", scheduleRefresh);

      window.removeEventListener("pageshow", scheduleRefresh);

      images.forEach((image) => {
        image.removeEventListener("load", scheduleRefresh);
        image.removeEventListener("error", scheduleRefresh);
      });

      media.revert();
    };
  }, [sectionRef]);
}
