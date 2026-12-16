import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

import { initializeCompanyMotion } from "../components/companyOverview/company-motion";

import {
  ABOUT_EDITORIAL_MOTION,
  initializeAboutContentMotion,
} from "../components/aboutUS/about-content-motion";

import {
  FOUNDER_EDITORIAL_MOTION,
  initializeFounderEditorialMotion,
} from "../components/aboutUS/aboutFOUNDER/founder-editorial-motion";

import {
  SERVICES_STACK_MOTION,
  initializeServicesStack,
  getWeightedLogicalProgress,
  getServicesStackProgress,
  getServicesSceneProgress,
} from "../components/services/services-stack-motion";

import {
  METHODOLOGY_MOTION,
  initializeMethodologyMotion,
  getMethodologyProgress,
  getMethodologySceneProgress,
} from "../components/methodology/methodology-motion";

import {
  TRUSTED_CLIENTS_MOTION,
  initializeTrustedClientsReveal,
} from "../components/trustedClients/trustedClients-motion";

import { initializeFooterMotion } from "../components/footer/footer-motion";

import {
  ABOUT_SCROLL_SEGMENTS,
  CLIENTS_STOP,
  ABOUT_MOTION,
  CONTENT_EXCHANGE_MOTION,
  NAVIGATION_STOPS,
} from "./scroll-config";

import type { AboutMotionElements } from "./scroll-types";

import {
  clamp,
  remap,
  saveProperties,
  restoreProperties,
} from "./scroll-utils";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export const CONTINUOUS_SCROLL_MOTION = {
  desktopScrub: 0.45,
  mobileScrub: 0.25,
  navigationDuration: 1.2,
} as const;

/*
  LOGICAL SCROLL ORDER

  0 — Landing
  1 — About introduction
  2 — About completed
  3 — Services
  4 — Founder introduction
  5 — Founder biography
  6 — Methodology
  7 — Company overview
  8 — Trusted clients
  9 — Footer
*/

export function initializeScrollController({
  section,
  stage,
  headingWords,
}: AboutMotionElements) {
  const track = section.closest<HTMLElement>(".ayush-cascade-track");

  const home = track?.querySelector<HTMLElement>(".landing-page");

  const viewport = home?.parentElement;

  const heroBackground = home?.querySelector<HTMLElement>(
    ".landing-background",
  );

  const heroContent = home?.querySelector<HTMLElement>(".landing-content");

  const heroWordmark = home?.querySelector<HTMLElement>(
    ".landing-kinetic-wordmark",
  );

  const heading = headingWords[0]?.closest<HTMLElement>(".about-heading");

  const services = section.querySelector<HTMLElement>(".services-stage");

  const founder = section.querySelector<HTMLElement>(
    ".founder-editorial-stage",
  );

  const methodology = section.querySelector<HTMLElement>(".methodology-stage");

  const company = section.querySelector<HTMLElement>(".company-overview");

  const clients = section.querySelector<HTMLElement>(".trusted-clients-stage");

  const footer = viewport?.querySelector<HTMLElement>(".monumental-footer");

  const clientCard = clients?.querySelector<HTMLElement>(
    ".trusted-clients-card",
  );

  const port = stage.querySelector<HTMLElement>(".about-editorial-scrollport");

  if (
    !track ||
    !home ||
    !viewport ||
    !heroBackground ||
    !heroContent ||
    !heading ||
    !services ||
    !founder ||
    !methodology ||
    !company ||
    !clients ||
    !footer ||
    !clientCard ||
    !port
  ) {
    console.warn("AYUSH: Continuous scroll elements are missing.");

    return () => {};
  }

  /* PHYSICAL SCENE ORDER */

  const panels = [stage, services, founder, methodology, company, clients];

  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    const config = ABOUT_MOTION.scroll;
    const exchange = CONTENT_EXCHANGE_MOTION;

    const weights = Array.from(
      { length: ABOUT_SCROLL_SEGMENTS },
      (_, index) => {
        if (index === 0) return 1.2;

        if (index === ABOUT_EDITORIAL_MOTION.startStop) {
          return ABOUT_EDITORIAL_MOTION.segmentWeight;
        }

        if (index === SERVICES_STACK_MOTION.startStop) {
          return SERVICES_STACK_MOTION.segmentWeight;
        }

        if (index === FOUNDER_EDITORIAL_MOTION.startStop) {
          return FOUNDER_EDITORIAL_MOTION.segmentWeight;
        }

        if (index === METHODOLOGY_MOTION.startStop) {
          return METHODOLOGY_MOTION.segmentWeight;
        }

        return 1;
      },
    );

    const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);

    const events = new AbortController();

    let disposed = false;

    let master: ScrollTrigger | null = null;

    let navigationTween: gsap.core.Tween | undefined;

    let lastLogical = -1;

    const playhead = {
      progress: 0,
    };

    /* SAVE ORIGINAL INLINE PROPERTIES */

    const saved = new Map<HTMLElement, ReturnType<typeof saveProperties>>();

    function remember(element: HTMLElement, properties: string[]) {
      saved.set(element, saveProperties(element, properties));
    }

    remember(track, [
      "--ayush-scroll-length",
      "--ayush-curtain-length",
      "--ayush-home-mask",
    ]);

    remember(viewport, ["touch-action", "background-color"]);

    remember(section, ["translate", "will-change"]);

    for (const element of [heroBackground, heroContent]) {
      remember(element, [
        "translate",
        "visibility",
        "opacity",
        "clip-path",
        "-webkit-clip-path",
        "will-change",
      ]);
    }

    if (heroWordmark) {
      remember(heroWordmark, ["translate", "will-change"]);
    }

    panels.forEach((panel) => {
      remember(panel, [
        "visibility",
        "transform",
        "transform-origin",
        "z-index",
        "clip-path",
        "-webkit-clip-path",
        "will-change",
        "pointer-events",
        "box-shadow",
        "opacity",
      ]);
    });

    const interactive = [...panels, heroContent];

    const originalInert = interactive.map((element) => element.inert);

    const covered = stage.hasAttribute("data-about-covered");

    const wasReady = track.classList.contains("ayush-cascade-ready");

    /* GLOBAL PINNED CANVAS */

    track.style.setProperty(
      "--ayush-scroll-length",
      `${config.distance * weightTotal * 100}svh`,
    );

    track.style.setProperty(
      "--ayush-curtain-length",
      `${config.distance * weights[0] * 100}svh`,
    );

    track.style.setProperty("--ayush-home-mask", "inset(0%)");

    track.classList.add("ayush-cascade-ready");

    viewport.style.setProperty("touch-action", "manipulation");

    viewport.style.setProperty("background-color", "#ffffff");

    /* SECTION ANIMATION MODULES */

    const aboutMotion = initializeAboutContentMotion(stage, heading);

    const stackMotion = initializeServicesStack(services);

    const founderMotion = initializeFounderEditorialMotion(founder);

    const methodMotion = initializeMethodologyMotion(methodology);

    const companyMotion = initializeCompanyMotion(company);

    const clientMotion = initializeTrustedClientsReveal(clients);

    const footerMotion = initializeFooterMotion(footer, section, clientCard);

    /* LANDING PAGE HANDOFF */

    function renderHome(progress: number) {
      const p = clamp(progress);

      const height = Math.max(1, viewport!.clientHeight);

      for (const layer of [heroBackground!, heroContent!]) {
        layer.style.visibility = p >= 1 ? "hidden" : "visible";

        layer.style.opacity = p >= 1 ? "0" : "1";

        layer.style.setProperty("clip-path", "none");

        layer.style.setProperty("-webkit-clip-path", "none");

        layer.style.setProperty(
          "translate",

          p >= 1 ? "none" : `0 ${-height * p}px`,
        );

        layer.style.willChange = p > 0 && p < 1 ? "translate" : "auto";
      }

      section.style.setProperty(
        "translate",

        p >= 1 ? "none" : `0 ${height * (1 - p)}px`,
      );

      section.style.willChange = p > 0 && p < 1 ? "translate" : "auto";

      if (heroWordmark) {
        heroWordmark.style.setProperty(
          "translate",

          p >= 1 ? "none" : `0 ${-height * p * 0.06}px`,
        );

        heroWordmark.style.willChange = p > 0 && p < 1 ? "translate" : "auto";
      }

      heroContent!.inert = p > 0 || originalInert[panels.length];
    }

    /* MAP LOGICAL STOPS TO PHYSICAL SCENES */

    function getPanelProgress(scene: number) {
      // About stays pinned throughout stops 1–2.

      if (scene <= 2) return 0;

      // About -> Services -> Founder.

      if (scene <= 4) {
        return scene - 2;
      }

      // Founder remains pinned while its
      // biography scrolls into view.

      if (scene <= 5) {
        return 2;
      }

      // Founder -> Methodology -> Company
      // -> Trusted Clients.

      return Math.min(5, scene - 3);
    }

    /* GLOBAL SCENE RENDERER */

    function renderPanels(logical: number) {
      const scene = getMethodologySceneProgress(
        getServicesSceneProgress(logical),
      );

      const panelProgress = getPanelProgress(scene);

      const lower = Math.min(
        panels.length - 2,

        Math.floor(panelProgress),
      );

      const upper = lower + 1;

      const fraction = clamp(panelProgress - lower);

      const between = fraction > 0 && fraction < 1;

      const clientsRegion = scene >= 7;

      /* ABOUT CURTAINS */

      aboutMotion.render(clamp(logical - ABOUT_EDITORIAL_MOTION.startStop));

      /* SERVICES STICKY INDEX */

      stackMotion.render(getServicesStackProgress(logical));

      /* NEW FOUNDER MOTION */

      founderMotion.render(
        clamp(scene - 3),

        clamp(logical - FOUNDER_EDITORIAL_MOTION.startStop),
      );

      /* METHODOLOGY PRECISION PATH */

      methodMotion.render(getMethodologyProgress(logical));

      /* COMPANY OVERVIEW */

      companyMotion.render(
        remap(
          clamp(scene - 6),

          exchange.company.start,

          exchange.company.end,
        ),
      );

      /* TRUSTED CLIENTS */

      const clientProgress = clamp(scene - 7);

      const clientTravel = clientMotion.render(clientProgress);

      panels.forEach((panel, index) => {
        const visible =
          (index === lower && fraction < 1) ||
          (index === upper && fraction > 0) ||
          (clientsRegion && index === 4);

        let transform = "none";

        let origin = "center center";

        /*
            Continuous vertical movement
            between all full-screen scenes.
          */

        if (between && !clientsRegion) {
          if (index === lower) {
            transform = `translate3d(0, ${-100 * fraction}%, 0)`;
          }

          if (index === upper) {
            transform = `translate3d(0, ${100 * (1 - fraction)}%, 0)`;
          }
        }

        /*
            Preserve the 45vh Trusted Clients
            composition and layered reveal.
          */

        if (clientsRegion) {
          if (index === 4) {
            transform = `translate3d(0, ${
              -TRUSTED_CLIENTS_MOTION.sectionHeight * clientTravel
            }%, 0)`;
          }

          if (index === 5) {
            origin = "center bottom";

            transform =
              clientProgress >= 1
                ? "none"
                : `translate3d(0, ${(1 - clientTravel) * 100}%, 0)`;
          }
        }

        panel.style.visibility = visible ? "visible" : "hidden";

        panel.style.zIndex = String(index + 1);

        panel.style.transform = transform;

        panel.style.transformOrigin = origin;

        panel.style.clipPath = "none";

        panel.style.setProperty("-webkit-clip-path", "none");

        panel.style.boxShadow = "none";

        panel.style.willChange = between && visible ? "transform" : "auto";
      });

      /* INTERACTION ACCESSIBILITY */

      const at = (a: number, b: number) => Math.abs(a - b) < 0.00001;

      const active = [
        logical >= 1 && logical < 3,

        at(scene, 3),

        scene >= 4 && scene <= 5,

        at(scene, 6),

        at(scene, 7),

        scene >= 8,
      ];

      panels.forEach((panel, index) => {
        panel.inert = !active[index] || originalInert[index];

        panel.style.pointerEvents = active[index] ? "auto" : "none";
      });

      stage.toggleAttribute(
        "data-about-covered",

        panelProgress >= 1,
      );
    }

    /* WEIGHTED NAVIGATION POSITIONS */

    function getStops(trigger = master) {
      if (!trigger) return null;

      const start = Math.max(0, trigger.start);

      const end = Math.min(ScrollTrigger.maxScroll(window), trigger.end);

      if (end <= start) return null;

      let accumulated = 0;

      return [
        Math.round(start),

        ...weights.map((weight) => {
          accumulated += weight;

          return Math.round(
            start + ((end - start) * accumulated) / weightTotal,
          );
        }),
      ];
    }

    /* SINGLE MASTER PLAYHEAD */

    function sync(force = false, trigger = master) {
      if (
        disposed ||
        document.hidden ||
        document.documentElement.classList.contains("is-loading")
      ) {
        return;
      }

      const stops = getStops(trigger);

      if (!stops) return;

      const position =
        stops[0] +
        (stops[stops.length - 1] - stops[0]) * clamp(playhead.progress);

      const logical = getWeightedLogicalProgress(position, stops, 0);

      if (!force && logical === lastLogical) {
        return;
      }

      renderHome(logical);

      renderPanels(logical);

      footerMotion.render(clamp(logical - CLIENTS_STOP));

      lastLogical = logical;
    }

    const masterTween = gsap.to(playhead, {
      progress: 1,
      duration: 1,
      ease: "none",
      paused: true,

      onUpdate: () => sync(),
    });

    master = ScrollTrigger.create({
      id: "ayush-layered-parallax",

      trigger: track,

      start: "top top",

      end: "clamp(bottom bottom)",

      animation: masterTween,

      scrub: window.matchMedia("(max-width: 700px)").matches
        ? CONTINUOUS_SCROLL_MOTION.mobileScrub
        : CONTINUOUS_SCROLL_MOTION.desktopScrub,

      markers: config.markers,

      onRefresh: (self) => {
        self.getTween()?.progress(1);

        masterTween.progress(self.progress, true);

        sync(true, self);
      },
    });

    /* GSAP NAVIGATION */

    function cancelNavigation() {
      navigationTween?.kill();

      navigationTween = undefined;
    }

    function navigate(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const link = target.closest<HTMLAnchorElement>('a[href^="#"]');

      if (!link) return;

      const stop = NAVIGATION_STOPS[link.hash];

      if (stop === undefined) return;

      const destination = getStops()?.[stop];

      if (destination === undefined) return;

      event.preventDefault();

      cancelNavigation();

      navigationTween = gsap.to(window, {
        scrollTo: {
          y: destination,

          autoKill: true,

          onAutoKill: () => {
            navigationTween = undefined;
          },
        },

        duration: CONTINUOUS_SCROLL_MOTION.navigationDuration,

        ease: "power2.inOut",

        overwrite: "auto",

        onComplete: () => {
          navigationTween = undefined;
        },
      });
    }

    /* LIFECYCLE */

    function refresh() {
      if (disposed || document.hidden) {
        return;
      }

      ScrollTrigger.refresh();

      sync(true);
    }

    window.addEventListener("click", navigate, {
      capture: true,
      signal: events.signal,
    });

    window.addEventListener("pageshow", refresh, {
      signal: events.signal,
    });

    document.addEventListener("visibilitychange", refresh, {
      signal: events.signal,
    });

    /*
        Navigation tweens can be interrupted.
        Native scrolling is never prevented.
      */

    window.addEventListener("wheel", cancelNavigation, {
      passive: true,
      signal: events.signal,
    });

    window.addEventListener("touchstart", cancelNavigation, {
      passive: true,
      signal: events.signal,
    });

    window.addEventListener(
      "keydown",

      (event) => {
        if (
          [
            "ArrowUp",
            "ArrowDown",
            "PageUp",
            "PageDown",
            "Home",
            "End",
            " ",
          ].includes(event.key)
        ) {
          cancelNavigation();
        }
      },

      {
        signal: events.signal,
      },
    );

    ScrollTrigger.refresh();

    sync(true);

    void document.fonts.ready.then(refresh);

    /* COMPLETE CLEANUP */

    return () => {
      disposed = true;

      events.abort();

      cancelNavigation();

      master?.kill();

      masterTween.kill();

      footerMotion.destroy();
      clientMotion.destroy();
      companyMotion.destroy();
      methodMotion.destroy();
      founderMotion.destroy();
      stackMotion.destroy();
      aboutMotion.destroy();

      saved.forEach((properties, element) => {
        restoreProperties(element, properties);
      });

      interactive.forEach((element, index) => {
        element.inert = originalInert[index];
      });

      stage.toggleAttribute("data-about-covered", covered);

      track.classList.toggle("ayush-cascade-ready", wasReady);
    };
  });

  return () => media.revert();
}
