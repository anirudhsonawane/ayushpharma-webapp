import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   ABOUT US PAGE — GPU SCROLL CHOREOGRAPHY
   - Scrubbed Word-by-Word Ink Fill (.aup-ink-word)
   - Hero Staggered Entrance
   - Story & Stat Card Reveals
   - Layered Founder Polaroid Counter-Parallax
   - Milestone Timeline, How We Work Carousel & CTA

   Scoped strictly to the .aup-page scroller.
   Transforms, opacity & color only (zero layout shift).
========================================= */

export function useAboutUsPageMotion(
  pageRef: RefObject<HTMLElement | null>,
  isOpen: boolean,
) {
  useEffect(() => {
    const page = pageRef.current;
    if (!page || !isOpen) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      const inkWords = page.querySelectorAll<HTMLElement>(".aup-ink-word");
      if (inkWords.length) {
        gsap.set(inkWords, { color: "#0b5497" });
      }
      return;
    }

    let disposed = false;
    let raf1 = 0;
    let raf2 = 0;
    let ctx: gsap.Context | null = null;

    // Wait two paint frames so hidden->visible geometry settles accurately
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (disposed || !page.isConnected) return;

        ctx = gsap.context(() => {
          /* ---------------------------------
             01. HERO ENTRANCE (ON OPEN)
          --------------------------------- */
          const heroTargets = page.querySelectorAll(
            ".aup-wordmark, .aup-hero-grid .aup-eyebrow, .aup-headline",
          );
          if (heroTargets.length) {
            gsap.fromTo(
              heroTargets,
              { y: 38, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.78,
                stagger: 0.09,
                ease: "power3.out",
                clearProps: "transform,opacity",
              },
            );
          }

          /* ---------------------------------
             03. SCRUBBED WORD-BY-WORD INK FILL
          --------------------------------- */
          const inkSection = page.querySelector<HTMLElement>(".aup-ink-band");
          const inkWords = page.querySelectorAll<HTMLElement>(".aup-ink-word");
          if (inkSection && inkWords.length) {
            gsap.fromTo(
              inkWords,
              { color: "rgba(16, 16, 25, 0.14)" },
              {
                color: "#0b5497",
                ease: "none",
                stagger: 0.12,
                scrollTrigger: {
                  scroller: page,
                  trigger: inkSection,
                  start: "top 78%",
                  end: "bottom 48%",
                  scrub: 0.45,
                },
              },
            );
          }

          /* ---------------------------------
             04. STORY PARAGRAPHS + STATS
          --------------------------------- */
          const copyItems = page.querySelectorAll(".aup-copy > p");
          if (copyItems.length) {
            gsap.from(copyItems, {
              y: 26,
              opacity: 0,
              duration: 0.65,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                scroller: page,
                trigger: ".aup-story",
                start: "top 80%",
                once: true,
              },
            });
          }

          const statCards = page.querySelectorAll(".aup-stat-card");
          if (statCards.length) {
            gsap.from(statCards, {
              y: 24,
              opacity: 0,
              scale: 0.96,
              duration: 0.6,
              stagger: 0.09,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                scroller: page,
                trigger: ".aup-stats",
                start: "top 86%",
                once: true,
              },
            });
          }

          /* ---------------------------------
             05. LAYERED POLAROID PARALLAX
          --------------------------------- */
          const backingPaper = page.querySelector<HTMLElement>(
            ".aup-portrait-paper",
          );
          const polaroid = page.querySelector<HTMLElement>(".aup-polaroid");

          if (backingPaper) {
            gsap.fromTo(
              backingPaper,
              { y: 24, rotate: -7 },
              {
                y: -20,
                rotate: -2.5,
                ease: "none",
                scrollTrigger: {
                  scroller: page,
                  trigger: ".aup-founder",
                  start: "top 95%",
                  end: "bottom 15%",
                  scrub: 0.6,
                },
              },
            );
          }

          if (polaroid) {
            gsap.fromTo(
              polaroid,
              { y: -12, rotate: 3.5 },
              {
                y: 16,
                rotate: 0.8,
                ease: "none",
                scrollTrigger: {
                  scroller: page,
                  trigger: ".aup-founder",
                  start: "top 95%",
                  end: "bottom 15%",
                  scrub: 0.6,
                },
              },
            );
          }

          const founderRows = page.querySelectorAll(".aup-founder-row");
          if (founderRows.length) {
            gsap.from(founderRows, {
              y: 18,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: "power2.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                scroller: page,
                trigger: ".aup-founder-meta",
                start: "top 88%",
                once: true,
              },
            });
          }

          /* ---------------------------------
             06. MILESTONE TIMELINE (2012-2026)
          --------------------------------- */
          const milestones = page.querySelectorAll(".aup-milestone");
          if (milestones.length) {
            gsap.from(milestones, {
              y: 34,
              opacity: 0,
              duration: 0.68,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                scroller: page,
                trigger: ".aup-timeline",
                start: "top 82%",
                once: true,
              },
            });
          }

          /* ---------------------------------
             07. HOW WE WORK CAROUSEL
             (Animate wrapper, never cards directly,
              so GSAP never fights card CSS transform)
          --------------------------------- */
          const hwwHead = page.querySelector(".aup-hww-head");
          const hwwRail = page.querySelector(".aup-hww-rail");
          if (hwwHead || hwwRail) {
            gsap.from([hwwHead, hwwRail].filter(Boolean), {
              y: 26,
              opacity: 0,
              duration: 0.65,
              stagger: 0.09,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                scroller: page,
                trigger: ".aup-hww",
                start: "top 82%",
                once: true,
              },
            });
          }

          const hwwTrackWrap = page.querySelector(".aup-hww-track-wrap");
          if (hwwTrackWrap) {
            gsap.from(hwwTrackWrap, {
              y: 28,
              opacity: 0,
              duration: 0.68,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                scroller: page,
                trigger: ".aup-hww",
                start: "top 80%",
                once: true,
              },
            });
          }

          /* ---------------------------------
             08. BOTTOM CTA BAND
          --------------------------------- */
          const ctaBand = page.querySelector(".aup-cta-band");
          if (ctaBand) {
            gsap.from(ctaBand.children, {
              y: 24,
              opacity: 0,
              duration: 0.65,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                scroller: page,
                trigger: ctaBand,
                start: "top 88%",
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
