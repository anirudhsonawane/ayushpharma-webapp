import gsap from "gsap";
import { useLayoutEffect } from "react";
import type { RefObject } from "react";

/* ===== KINETIC INTRO ===== */
/* =========================================
   MASTER KINETIC INTRO CONTROLS
========================================= */

export const KINETIC_INTRO = {
  /* Total duration */

  duration: 3.2,

  /* Initial wordmark scale */

  initialScale: 0.67,

  /* Individual letter reveal */

  letterDuration: 0.65,
  letterStagger: 0.043,

  /* Typography movement */

  settleStart: 1.2,
  settleDuration: 1.36,

  /* Homepage content reveal */

  contentStart: 1.79,
  contentDuration: 0.82,
  contentStagger: 0.118,
};

/* =========================================
   INITIALIZE LANDING MOTION

   Animate the actual homepage wordmark
   using measured FLIP-style geometry.

   No duplicated typography.
   No canvas.
   No background replacement.
========================================= */

export function initializeLandingMotion(
  page: HTMLElement,
  onComplete: () => void,
) {
  /* =======================================
     ACTUAL HOMEPAGE WORDMARK
  ======================================= */

  const wordmark = page.querySelector<HTMLElement>(".landing-kinetic-wordmark");

  if (!wordmark) {
    throw new Error("Kinetic wordmark not found.");
  }

  /* Individual letter elements. */

  const letters = Array.from(
    wordmark.querySelectorAll<HTMLElement>(".landing-kinetic-letter"),
  );

  /* =======================================
     HOMEPAGE REVEAL ORDER
  ======================================= */

  const content = [
    ".landing-navbar",
    ".landing-editorial-eyebrow",
    ".landing-editorial-headline",
    ".landing-editorial-cta",
    ".landing-editorial-scroll",
  ].flatMap((selector) => {
    const element = page.querySelector<HTMLElement>(selector);

    return element ? [element] : [];
  });

  /* =======================================
     CALCULATE THE FINAL POSITION

     Measure the wordmark at its normal
     homepage position before animating.
  ======================================= */

  const bounds = wordmark.getBoundingClientRect();

  const hero = page.getBoundingClientRect();

  /* Horizontal movement. */

  const dx = hero.left + hero.width / 2 - (bounds.left + bounds.width / 2);

  /* Vertical movement. */

  const dy = hero.top + hero.height / 2 - (bounds.top + bounds.height / 2);

  const config = KINETIC_INTRO;

  let timeline: gsap.core.Timeline;

  /* =======================================
     GSAP CONTEXT

     Revert only intro-owned animation
     properties after the animation ends.
  ======================================= */

  const context = gsap.context(() => {
    /* =====================================
       INITIAL WORDMARK STATE
    ===================================== */

    gsap.set(wordmark, {
      x: dx,
      y: dy,
      scale: config.initialScale,
    });

    /* Letters start below their masks. */

    gsap.set(letters, {
      yPercent: 115,
    });

    /* Hide remaining homepage content. */

    gsap.set(content, {
      opacity: 0,
      y: 18,
    });

    /* =====================================
       MASTER TIMELINE
    ===================================== */

    timeline = gsap.timeline({
      paused: true,
      onComplete,
    });

    /* =====================================
       PHASE 01

       KINETIC LETTER REVEAL
    ===================================== */

    timeline.to(
      letters,
      {
        yPercent: 0,

        duration: config.letterDuration,

        stagger: config.letterStagger,

        ease: "power4.out",
      },
      0.07,
    );

    /* =====================================
       PHASE 02

       EXPAND AND SETTLE
    ===================================== */

    timeline.to(
      wordmark,
      {
        x: 0,

        y: 0,

        scale: 1,

        duration: config.settleDuration,

        ease: "power4.inOut",
      },
      config.settleStart,
    );

    /* =====================================
       PHASE 03

       REVEAL THE HOMEPAGE CONTENT
    ===================================== */

    timeline.to(
      content,
      {
        opacity: 1,

        y: 0,

        duration: config.contentDuration,

        stagger: config.contentStagger,

        ease: "power3.out",
      },
      config.contentStart,
    );

    /* Maintain the approved overall duration. */

    timeline.to(
      {},
      {
        duration: 0.01,
      },
      config.duration - 0.01,
    );
  }, page);

  /* =======================================
     PRELOADER CONTROLLER
  ======================================= */

  return {
    play: () => timeline.play(0),

    dispose: () => {
      timeline?.kill();

      context.revert();
    },
  };
}

/* ===== HOVER ANIMATIONS ===== */
/* =========================================
   AYUSH PHARMA & ENGINEERING
   GLOBAL GSAP HOVER CONTROLLER
========================================= */

/* =========================================
   GLOBAL ANIMATION CONTROLS
========================================= */

const HOVER_CONFIG = {
  /* Global easing */

  ease: "power2.inOut",

  /* Global playback speed */

  hoverInSpeed: 1,
  hoverOutSpeed: 1,

  /* Brand animation */

  brand: {
    duration: 0.55,
    dividerDuration: 0.35,
    nameDuration: 0.45,
    subtitleDuration: 0.45,
    nameDelay: 0.04,
    subtitleDelay: 0.08,
  },

  /* Navbar animation */

  navigation: {
    duration: 0.5,
    stagger: 0.022,
    underlineDuration: 0.5,
  },

  /* Hamburger animation */

  hamburger: {
    duration: 0.35,
    scale: 0.65,
  },

  /* Main headline animation */

  headline: {
    duration: 0.65,
    distance: 125,
    ease: "power2.inOut",
  },

  /* Expanded menu links */

  menu: {
    duration: 0.4,
    textDistance: 8,
    arrowX: 4,
    arrowY: -4,
  },
};

/* =========================================
   LANDING HOVER HOOK
========================================= */

export function useLandingHover(pageRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const page = pageRef.current;

    if (!page) return;

    const media = gsap.matchMedia();

    /* =====================================
       ENABLE GSAP FOR DESKTOP INTERACTION

       Touch devices and reduced-motion
       users retain the existing CSS rules.
    ===================================== */

    media.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        page.classList.add("landing-gsap-hover");

        const cleanups: Array<() => void> = [];

        /* =================================
           SHARED HOVER HANDLER

           Timelines reverse from their
           current position.

           No animation restarts or jumps.
        ================================= */

        const bindHover = (
          element: HTMLElement,
          timeline: gsap.core.Timeline,
          isEnabled: () => boolean = () => true,
        ) => {
          let pointerInside = element.matches(":hover");

          let keyboardFocused = element.matches(":focus-visible");

          /* =================================
             UPDATE ANIMATION STATE
          ================================= */

          const update = () => {
            const active = isEnabled() && (pointerInside || keyboardFocused);

            if (active) {
              timeline.timeScale(HOVER_CONFIG.hoverInSpeed).play();
            } else {
              timeline.timeScale(HOVER_CONFIG.hoverOutSpeed).reverse();
            }
          };

          /* =================================
             POINTER ENTER
          ================================= */

          const handleEnter = (event: PointerEvent) => {
            if (event.pointerType === "touch") {
              return;
            }

            pointerInside = true;

            update();
          };

          /* =================================
             POINTER LEAVE
          ================================= */

          const handleLeave = () => {
            pointerInside = false;

            update();
          };

          /* =================================
             KEYBOARD FOCUS
          ================================= */

          const handleFocus = () => {
            keyboardFocused = element.matches(":focus-visible");

            update();
          };

          /* =================================
             KEYBOARD BLUR
          ================================= */

          const handleBlur = () => {
            keyboardFocused = false;

            update();
          };

          /* =================================
             REGISTER EVENT LISTENERS
          ================================= */

          element.addEventListener("pointerenter", handleEnter);

          element.addEventListener("pointerleave", handleLeave);

          element.addEventListener("focusin", handleFocus);

          element.addEventListener("focusout", handleBlur);

          /* =================================
             REMOVE EVENT LISTENERS
          ================================= */

          cleanups.push(() => {
            element.removeEventListener("pointerenter", handleEnter);

            element.removeEventListener("pointerleave", handleLeave);

            element.removeEventListener("focusin", handleFocus);

            element.removeEventListener("focusout", handleBlur);
          });

          update();

          return update;
        };

        /* =================================
           01 — AP LOGO HOVER
        ================================= */

        const navbar = page.querySelector<HTMLElement>(".landing-navbar");

        const brand = page.querySelector<HTMLElement>(".landing-brand");

        const brandDivider = page.querySelector<HTMLElement>(
          ".landing-brand-divider",
        );

        const brandName = page.querySelector<HTMLElement>(
          ".landing-brand-name",
        );

        const brandSubtitle = page.querySelector<HTMLElement>(
          ".landing-brand-subtitle",
        );

        if (navbar && brand && brandDivider && brandName && brandSubtitle) {
          /* =================================
             INITIAL BRAND POSITIONS
          ================================= */

          gsap.set(navbar, {
            "--gsap-brand-progress": 0,
          });

          gsap.set(brandDivider, {
            scaleY: 0,

            opacity: 0,

            transformOrigin: "center center",
          });

          gsap.set(brandName, {
            x: 0,

            xPercent: -105,

            opacity: 0,
          });

          gsap.set(brandSubtitle, {
            x: 0,

            xPercent: -105,

            opacity: 0,
          });

          /* =================================
             BRAND HOVER TIMELINE
          ================================= */

          const brandTimeline = gsap.timeline({
            paused: true,

            defaults: {
              ease: HOVER_CONFIG.ease,
            },
          });

          brandTimeline

            /* Expand navbar grid */

            .to(
              navbar,
              {
                "--gsap-brand-progress": 1,

                duration: HOVER_CONFIG.brand.duration,
              },
              0,
            )

            /* Divider reveal */

            .to(
              brandDivider,
              {
                scaleY: 1,

                opacity: 1,

                duration: HOVER_CONFIG.brand.dividerDuration,
              },
              0,
            )

            /* Ayush reveal */

            .to(
              brandName,
              {
                xPercent: 0,

                opacity: 1,

                duration: HOVER_CONFIG.brand.nameDuration,
              },
              HOVER_CONFIG.brand.nameDelay,
            )

            /* Pharma & Engineering reveal */

            .to(
              brandSubtitle,
              {
                xPercent: 0,

                opacity: 1,

                duration: HOVER_CONFIG.brand.subtitleDuration,
              },
              HOVER_CONFIG.brand.subtitleDelay,
            );

          /* Register logo hover */

          bindHover(brand, brandTimeline);
        }

        /* =================================
           02 — NAVIGATION LETTER ROLL
        ================================= */

        const navigationLinks =
          page.querySelectorAll<HTMLElement>(".landing-nav-link");

        navigationLinks.forEach((link) => {
          const letters =
            link.querySelectorAll<HTMLElement>(".nav-roll-letter");

          if (!letters.length) return;

          /* =================================
             INITIAL LETTER POSITIONS
          ================================= */

          gsap.set(letters, {
            y: 0,

            yPercent: 0,
          });

          gsap.set(link, {
            "--gsap-underline-progress": 0,
          });

          /* =================================
             NAVIGATION HOVER TIMELINE
          ================================= */

          const navigationTimeline = gsap.timeline({
            paused: true,

            defaults: {
              ease: HOVER_CONFIG.ease,
            },
          });

          navigationTimeline

            /* Staggered letter roll */

            .to(
              letters,
              {
                yPercent: -100,

                duration: HOVER_CONFIG.navigation.duration,

                stagger: {
                  each: HOVER_CONFIG.navigation.stagger,

                  from: "start",
                },
              },
              0,
            )

            /* Underline reveal */

            .to(
              link,
              {
                "--gsap-underline-progress": 1,

                duration: HOVER_CONFIG.navigation.underlineDuration,
              },
              0,
            );

          /* Register navigation hover */

          bindHover(link, navigationTimeline);
        });

        /* =================================
           03 — HAMBURGER HOVER

           GSAP controls the bottom line.

           Existing cross rotation remains
           controlled by landingMenu.css.
        ================================= */

        const menu = page.querySelector<HTMLElement>(".ape-menu");

        const menuTrigger =
          page.querySelector<HTMLElement>(".ape-menu-trigger");

        const bottomBar = page.querySelector<HTMLElement>(
          ".ape-menu-bar:last-child",
        );

        if (menu && menuTrigger && bottomBar) {
          /* =================================
             INITIAL BOTTOM LINE SCALE
          ================================= */

          gsap.set(bottomBar, {
            "--gsap-menu-scale": 1,
          });

          /* =================================
             HAMBURGER HOVER TIMELINE
          ================================= */

          const hamburgerTimeline = gsap.timeline({
            paused: true,

            defaults: {
              ease: HOVER_CONFIG.ease,
            },
          });

          hamburgerTimeline.to(bottomBar, {
            "--gsap-menu-scale": HOVER_CONFIG.hamburger.scale,

            duration: HOVER_CONFIG.hamburger.duration,
          });

          /* =================================
             REGISTER HAMBURGER HOVER

             Hover remains disabled while
             the expanded menu is open.
          ================================= */

          const updateHamburger = bindHover(
            menuTrigger,

            hamburgerTimeline,

            () => !menu.classList.contains("is-open"),
          );

          /* =================================
             OBSERVE MENU OPEN / CLOSE STATE

             Restore the full bottom line
             whenever the menu opens.
          ================================= */

          const menuObserver = new MutationObserver(() => {
            updateHamburger();
          });

          menuObserver.observe(menu, {
            attributes: true,

            attributeFilter: ["class"],
          });

          cleanups.push(() => {
            menuObserver.disconnect();
          });
        }

        /* =================================
           04 — AIRFLOW / SMOKE STUDY
        ================================= */

        const serviceSwitch = page.querySelector<HTMLElement>(
          ".landing-service-switch",
        );

        const originalText = page.querySelector<HTMLElement>(
          ".landing-service-original",
        );

        const alternateText = page.querySelector<HTMLElement>(
          ".landing-service-alternate",
        );

        if (serviceSwitch && originalText && alternateText) {
          /* =================================
             INITIAL HEADLINE POSITIONS
          ================================= */

          gsap.set(originalText, {
            y: 0,

            yPercent: 0,
          });

          gsap.set(alternateText, {
            y: 0,

            yPercent: HOVER_CONFIG.headline.distance,
          });

          /* =================================
             HEADLINE HOVER TIMELINE
          ================================= */

          const headlineTimeline = gsap.timeline({
            paused: true,

            defaults: {
              ease: HOVER_CONFIG.headline.ease,

              duration: HOVER_CONFIG.headline.duration,
            },
          });

          headlineTimeline

            /* AirFlow Visualisation exits */

            .to(
              originalText,
              {
                yPercent: -HOVER_CONFIG.headline.distance,
              },
              0,
            )

            /* Smoke Study enters */

            .to(
              alternateText,
              {
                yPercent: 0,
              },
              0,
            );

          /* Register headline hover */

          bindHover(serviceSwitch, headlineTimeline);
        }

        /* =================================
           05 — EXPANDED MENU LINK HOVER
        ================================= */

        const menuLinks = page.querySelectorAll<HTMLElement>(".ape-menu-link");

        menuLinks.forEach((link) => {
          const label = link.querySelector<HTMLElement>(".ape-menu-label");

          const arrow = link.querySelector<HTMLElement>(".ape-menu-arrow");

          if (!label || !arrow) return;

          /* =================================
             INITIAL MENU LINK POSITIONS
          ================================= */

          gsap.set(label, {
            x: 0,
          });

          gsap.set(arrow, {
            x: 0,

            y: 0,

            opacity: 0.7,
          });

          /* =================================
             MENU LINK HOVER TIMELINE
          ================================= */

          const menuTimeline = gsap.timeline({
            paused: true,

            defaults: {
              duration: HOVER_CONFIG.menu.duration,

              ease: HOVER_CONFIG.ease,
            },
          });

          menuTimeline

            /* Move menu label */

            .to(
              label,
              {
                x: HOVER_CONFIG.menu.textDistance,
              },
              0,
            )

            /* Move diagonal arrow */

            .to(
              arrow,
              {
                x: HOVER_CONFIG.menu.arrowX,

                y: HOVER_CONFIG.menu.arrowY,

                opacity: 1,
              },
              0,
            );

          /* Register menu link hover */

          bindHover(link, menuTimeline);
        });

        /* =================================
           CLEANUP

           Prevent duplicate event listeners
           during refresh and React HMR.
        ================================= */

        return () => {
          cleanups.forEach((cleanup) => {
            cleanup();
          });

          page.classList.remove("landing-gsap-hover");
        };
      },
    );

    /* =====================================
       REACT COMPONENT CLEANUP
    ===================================== */

    return () => {
      media.revert();
    };
  }, [pageRef]);
}

/* ===== SCROLL ANIMATIONS ===== */
/* =========================================
   AYUSH PHARMA & ENGINEERING

   GSAP CENTRE-COLLAPSE NAVBAR
========================================= */

/* =========================================
   ANIMATION CONTROLS
========================================= */

const SCROLL_NAV_CONFIG = {
  /* Scroll distance before collapse */

  threshold: 65,

  /* Main navbar collapse */

  duration: 0.75,
  ease: "power4.inOut",

  /* Navigation links */

  linksDuration: 0.22,
  linksDistance: -18,
  linksEase: "power3.out",

  /* Playback speed */

  collapseSpeed: 1,
  expandSpeed: 1,
};

/* =========================================
   NAVBAR SCROLL HOOK
========================================= */

export function useLandingScroll(pageRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const page = pageRef.current;

    if (!page) return;

    /* =====================================
       REQUIRED DOM ELEMENTS
    ===================================== */

    const navbar = page.querySelector<HTMLElement>(".landing-navbar");

    const navigation = page.querySelector<HTMLElement>(".landing-navigation");

    const menuTrigger =
      page.querySelector<HTMLButtonElement>(".ape-menu-trigger");

    if (!navbar || !navigation) return;

    const html = document.documentElement;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const originalInert = navigation.inert;

    /* =====================================
       GSAP CONTEXT

       Automatically restores styles
       and removes animations on unmount.
    ===================================== */

    const context = gsap.context(() => {
      let collapsed = false;

      let wasLoading = html.classList.contains("is-loading");

      /* ===================================
         INITIAL NAVBAR STATE
      =================================== */

      page.classList.add("landing-scroll-nav-ready");

      gsap.set(navbar, {
        "--dock-progress": 0,
      });

      gsap.set(navigation, {
        y: 0,
        autoAlpha: 1,
      });

      /* ===================================
         TRANSITION COMPLETION
      =================================== */

      const finishTransition = () => {
        navbar.classList.remove("landing-nav-docking");

        navbar.classList.toggle("landing-nav-is-collapsed", collapsed);

        navigation.inert = collapsed || originalInert;
      };

      /* ===================================
         MASTER NAVBAR TIMELINE

         Only the scroll progress variable
         and the desktop navigation wrapper
         are animated here.

         The existing hover controller
         remains completely independent.
      =================================== */

      const timeline = gsap.timeline({
        paused: true,

        onComplete: finishTransition,

        onReverseComplete: finishTransition,
      });

      timeline

        /* =================================
           01 — RETRACT NAVIGATION LINKS
        ================================= */

        .to(
          navigation,
          {
            y: SCROLL_NAV_CONFIG.linksDistance,

            autoAlpha: 0,

            duration: SCROLL_NAV_CONFIG.linksDuration,

            ease: SCROLL_NAV_CONFIG.linksEase,
          },
          0,
        )

        /* =================================
           02 — COLLAPSE TOWARDS CENTRE

           The CSS variable controls:

           - Navbar padding
           - Logo position
           - Logo width
           - Hamburger position
           - Background width
           - Border radius
           - Top spacing
           - Dropdown alignment
        ================================= */

        .to(
          navbar,
          {
            "--dock-progress": 1,

            duration: SCROLL_NAV_CONFIG.duration,

            ease: SCROLL_NAV_CONFIG.ease,
          },
          0,
        );

      /* ===================================
         MOVE KEYBOARD FOCUS

         Hidden desktop links must not
         retain keyboard focus.
      =================================== */

      const transferNavigationFocus = () => {
        const activeElement = document.activeElement;

        if (activeElement && navigation.contains(activeElement)) {
          menuTrigger?.focus({
            preventScroll: true,
          });
        }
      };

      /* ===================================
         UPDATE NAVBAR STATE
      =================================== */

      const setCollapsed = (nextCollapsed: boolean, immediate = false) => {
        /* Avoid restarting the same animation */

        if (nextCollapsed === collapsed && !immediate) {
          return;
        }

        collapsed = nextCollapsed;

        /* Disable hidden navigation links */

        if (collapsed) {
          transferNavigationFocus();
          navigation.inert = true;
        }

        navbar.classList.toggle("landing-nav-is-collapsed", collapsed);

        /* =================================
           INSTANT STATE

           Used for reduced motion,
           restored scroll positions,
           and preloader synchronization.
        ================================= */

        if (immediate || reducedMotion.matches) {
          timeline.pause().progress(collapsed ? 1 : 0);

          finishTransition();

          return;
        }

        /* =================================
           ANIMATED STATE
        ================================= */

        navbar.classList.add("landing-nav-docking");

        if (collapsed) {
          timeline.timeScale(SCROLL_NAV_CONFIG.collapseSpeed).play();
        } else {
          timeline.timeScale(SCROLL_NAV_CONFIG.expandSpeed).reverse();
        }
      };

      /* ===================================
         SCROLL POSITION SYNCHRONIZATION
      =================================== */

      const syncScroll = (immediate = false) => {
        /* Do not animate during preloader */

        if (html.classList.contains("is-loading")) {
          return;
        }

        const scrollPosition = Math.max(0, window.scrollY);

        setCollapsed(
          scrollPosition > SCROLL_NAV_CONFIG.threshold,

          immediate,
        );
      };

      /* ===================================
         SCROLL LISTENER

         Only changes state when the
         threshold is crossed.
      =================================== */

      const handleScroll = () => {
        syncScroll();
      };

      /* ===================================
         INTRO COMPLETION
      =================================== */

      const handleIntroComplete = () => {
        if (!html.classList.contains("is-loading")) {
          syncScroll(true);
        }
      };

      /* ===================================
         PRELOADER REPLAY SUPPORT

         Restores the original full-width
         navbar whenever the intro replays.
      =================================== */

      const introObserver = new MutationObserver(() => {
        const isLoading = html.classList.contains("is-loading");

        if (isLoading === wasLoading) {
          return;
        }

        wasLoading = isLoading;

        if (isLoading) {
          setCollapsed(false, true);

          return;
        }

        syncScroll(true);
      });

      introObserver.observe(html, {
        attributes: true,

        attributeFilter: ["class"],
      });

      /* ===================================
         REDUCED MOTION PREFERENCE
      =================================== */

      const handleMotionPreference = () => {
        if (html.classList.contains("is-loading")) {
          setCollapsed(false, true);

          return;
        }

        syncScroll(true);
      };

      /* ===================================
         REGISTER EVENT LISTENERS
      =================================== */

      window.addEventListener("scroll", handleScroll, {
        passive: true,
      });

      window.addEventListener("intro:complete", handleIntroComplete);

      reducedMotion.addEventListener("change", handleMotionPreference);

      /* ===================================
         INITIAL SCROLL POSITION
      =================================== */

      if (wasLoading) {
        setCollapsed(false, true);
      } else {
        syncScroll(true);
      }

      /* ===================================
         CLEANUP

         Prevent duplicated scroll handlers
         during React HMR and remounts.
      =================================== */

      return () => {
        window.removeEventListener("scroll", handleScroll);

        window.removeEventListener("intro:complete", handleIntroComplete);

        reducedMotion.removeEventListener("change", handleMotionPreference);

        introObserver.disconnect();

        navigation.inert = originalInert;

        navbar.classList.remove(
          "landing-nav-docking",
          "landing-nav-is-collapsed",
        );

        page.classList.remove("landing-scroll-nav-ready");
      };
    }, page);

    /* =====================================
       REACT CLEANUP
    ===================================== */

    return () => {
      context.revert();
    };
  }, [pageRef]);
}