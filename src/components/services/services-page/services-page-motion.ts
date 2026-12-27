import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   SERVICES PAGE — GPU SCROLL CHOREOGRAPHY
   - Hero wordmark & reticle entrance
   - Per-row Awwwards scroll reveal:
       1. Drawn top hairline rule (scaleX)
       2. Index snap (01–05)
       3. Masked serif title rise
       4. Staggered Venice Blue deliverables
       5. Copy fade & lift
       6. Horizontal clip-path image wipe
   - Continuous scrubbed parallax on each image

   Scoped strictly to the .svp-page scroller.
   Zero CSS transform transitions on GSAP targets
   (prevents any end-of-scroll jump).
========================================= */

export function useServicesPageMotion(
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
      return;
    }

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
          const heroTargets = page.querySelectorAll(
            ".svp-wordmark, .svp-hero-aside",
          );
          if (heroTargets.length) {
            gsap.fromTo(
              heroTargets,
              { y: 36, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.78,
                stagger: 0.1,
                ease: "power3.out",
                clearProps: "transform,opacity",
              },
            );
          }

          /* ---------------------------------
             02. PER-ROW AWWWARDS REVEAL
          --------------------------------- */
          const rows = page.querySelectorAll<HTMLElement>(".svp-row");

          rows.forEach((row) => {
            const rule = row.querySelector<HTMLElement>(".svp-row-rule");
            const idx = row.querySelector<HTMLElement>(".svp-idx");
            const title = row.querySelector<HTMLElement>(".svp-title");
            const microItems =
              row.querySelectorAll<HTMLElement>(".svp-micro-list li");
            const copy = row.querySelector<HTMLElement>(".svp-copy");
            const media = row.querySelector<HTMLElement>(".svp-media");
            const mediaImg = row.querySelector<HTMLElement>(".svp-media-img");

            const tl = gsap.timeline({
              scrollTrigger: {
                scroller: page,
                trigger: row,
                start: "top 88%",
                once: true,
              },
            });

            if (rule) {
              tl.fromTo(
                rule,
                { scaleX: 0 },
                {
                  scaleX: 1,
                  duration: 0.78,
                  ease: "power3.out",
                  clearProps: "transform",
                },
                0,
              );
            }

            if (idx) {
              tl.fromTo(
                idx,
                { y: 14, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.5,
                  ease: "power3.out",
                  clearProps: "transform,opacity",
                },
                0.06,
              );
            }

            if (title) {
              tl.fromTo(
                title,
                { yPercent: 108, opacity: 0 },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: 0.72,
                  ease: "power3.out",
                  clearProps: "transform,opacity",
                },
                0.08,
              );
            }

            if (microItems.length) {
              tl.fromTo(
                microItems,
                { y: 10, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.48,
                  stagger: 0.055,
                  ease: "power2.out",
                  clearProps: "transform,opacity",
                },
                0.16,
              );
            }

            if (copy) {
              tl.fromTo(
                copy,
                { y: 18, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.62,
                  ease: "power3.out",
                  clearProps: "transform,opacity",
                },
                0.18,
              );
            }

            if (media) {
              tl.fromTo(
                media,
                { clipPath: "inset(0 100% 0 0)" },
                {
                  clipPath: "inset(0 0% 0 0)",
                  duration: 0.82,
                  ease: "power4.inOut",
                  clearProps: "clipPath",
                },
                0.1,
              );
            }

            /* Continuous subtle scroll parallax inside each image frame */
            if (mediaImg) {
              gsap.fromTo(
                mediaImg,
                { y: -14, scale: 1.12 },
                {
                  y: 14,
                  scale: 1.12,
                  ease: "none",
                  scrollTrigger: {
                    scroller: page,
                    trigger: row,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.45,
                  },
                },
              );
            }
          });

          /* ---------------------------------
             03. BOTTOM CTA BAND
          --------------------------------- */
          const ctaBand = page.querySelector(".svp-cta-band");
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
