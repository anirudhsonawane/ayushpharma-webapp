import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   EXPERTS PAGE — GPU SCROLL CHOREOGRAPHY
   - Crisp Swiss hero entrance (intro, stacked name,
     vertical portrait clip-path wipe, metadata row)
   - About statement scroll reveal
   - Discipline cards staggered wipe + subtle parallax
   - Field team ledger hairline draw
   - Bottom CTA band entrance

   Scoped strictly to the .exp-page scroller.
   Zero CSS transform transitions on GSAP targets.
========================================= */

export function useExpertsPageMotion(
  pageRef: RefObject<HTMLElement | null>,
  isOpen: boolean,
) {
  useEffect(() => {
    const page = pageRef.current;
    if (!page || !isOpen) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) return;

    let disposed = false;
    let raf1 = 0;
    let raf2 = 0;
    let ctx: gsap.Context | null = null;

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (disposed || !page.isConnected) return;

        ctx = gsap.context(() => {
          /* ---------------------------------
             01. HERO ENTRANCE (ON OPEN)
          --------------------------------- */
          const heroMeta = page.querySelectorAll(
            ".exp-intro-row .exp-label, .exp-intro-copy, .exp-year-tag",
          );
          if (heroMeta.length) {
            gsap.fromTo(
              heroMeta,
              { y: 14, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.58,
                stagger: 0.06,
                ease: "power3.out",
                clearProps: "transform,opacity",
              },
            );
          }

          const nameLines = page.querySelectorAll(".exp-name-line");
          if (nameLines.length) {
            gsap.fromTo(
              nameLines,
              { yPercent: 108, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.82,
                stagger: 0.09,
                ease: "power4.out",
                clearProps: "transform,opacity",
              },
            );
          }

          const portraitFrame = page.querySelector(".exp-portrait-frame");
          if (portraitFrame) {
            gsap.fromTo(
              portraitFrame,
              { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.96 },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                opacity: 1,
                duration: 0.9,
                delay: 0.08,
                ease: "power4.inOut",
                clearProps: "clipPath,opacity",
              },
            );
          }

          const factCols = page.querySelectorAll(".exp-fact-col");
          if (factCols.length) {
            gsap.fromTo(
              factCols,
              { y: 16, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.07,
                delay: 0.28,
                ease: "power3.out",
                clearProps: "transform,opacity",
              },
            );
          }

          /* ---------------------------------
             02. ABOUT STATEMENT REVEAL
          --------------------------------- */
          const aboutBand = page.querySelector(".exp-about-band");
          if (aboutBand) {
            const aboutTargets = aboutBand.querySelectorAll(
              ".exp-label, .exp-statement, .exp-text-link",
            );
            gsap.fromTo(
              aboutTargets,
              { y: 28, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.72,
                stagger: 0.09,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  scroller: page,
                  trigger: aboutBand,
                  start: "top 82%",
                  once: true,
                },
              },
            );
          }

          /* ---------------------------------
             03. SELECTED WORK / DISCIPLINES
          --------------------------------- */
          const workHeader = page.querySelector(".exp-work-head");
          if (workHeader) {
            gsap.fromTo(
              workHeader.children,
              { y: 26, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.7,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  scroller: page,
                  trigger: workHeader,
                  start: "top 86%",
                  once: true,
                },
              },
            );
          }

          const workCards = page.querySelectorAll<HTMLElement>(".exp-work-card");
          workCards.forEach((card, index) => {
            const frame = card.querySelector<HTMLElement>(".exp-work-media");
            const meta = card.querySelector<HTMLElement>(".exp-work-meta");
            const img = card.querySelector<HTMLElement>(".exp-work-img");

            const tl = gsap.timeline({
              scrollTrigger: {
                scroller: page,
                trigger: card,
                start: "top 88%",
                once: true,
              },
            });

            if (frame) {
              tl.fromTo(
                frame,
                { clipPath: "inset(0 100% 0 0)" },
                {
                  clipPath: "inset(0 0% 0 0)",
                  duration: 0.8,
                  delay: (index % 3) * 0.06,
                  ease: "power4.inOut",
                  clearProps: "clipPath",
                },
                0,
              );
            }

            if (meta) {
              tl.fromTo(
                meta,
                { y: 14, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.55,
                  ease: "power3.out",
                  clearProps: "transform,opacity",
                },
                0.22,
              );
            }

            if (img) {
              gsap.fromTo(
                img,
                { y: -12, scale: 1.09 },
                {
                  y: 12,
                  scale: 1.09,
                  ease: "none",
                  scrollTrigger: {
                    scroller: page,
                    trigger: card,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.45,
                  },
                },
              );
            }
          });

          /* ---------------------------------
             04. TEAM DISCIPLINES LEDGER
          --------------------------------- */
          const ledgerRows = page.querySelectorAll<HTMLElement>(".exp-ledger-row");
          ledgerRows.forEach((row) => {
            const rule = row.querySelector<HTMLElement>(".exp-ledger-rule");
            const cells = row.querySelectorAll<HTMLElement>(".exp-ledger-cell");

            const tl = gsap.timeline({
              scrollTrigger: {
                scroller: page,
                trigger: row,
                start: "top 90%",
                once: true,
              },
            });

            if (rule) {
              tl.fromTo(
                rule,
                { scaleX: 0 },
                {
                  scaleX: 1,
                  duration: 0.72,
                  ease: "power3.out",
                  clearProps: "transform",
                },
                0,
              );
            }

            if (cells.length) {
              tl.fromTo(
                cells,
                { y: 12, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.48,
                  stagger: 0.05,
                  ease: "power2.out",
                  clearProps: "transform,opacity",
                },
                0.08,
              );
            }
          });

          /* ---------------------------------
             05. BOTTOM CTA BAND
          --------------------------------- */
          const ctaBand = page.querySelector(".exp-cta-band");
          if (ctaBand) {
            gsap.from(ctaBand.children, {
              y: 22,
              opacity: 0,
              duration: 0.65,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                scroller: page,
                trigger: ctaBand,
                start: "top 90%",
                once: true,
              },
            });
          }

          ScrollTrigger.refresh();
        }, page);
      });
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      ctx?.revert();
    };
  }, [pageRef, isOpen]);
}
