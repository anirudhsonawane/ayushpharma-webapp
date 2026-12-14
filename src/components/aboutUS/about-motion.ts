import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

import {
  FOUNDER_MOTION,
  initializeFounderMotion,
  initializeFounderEntrance,
} from "./aboutFOUNDER/founder-motion";

import { initializeCompanyMotion } from "../companyOverview/company-motion";

import {
  ABOUT_CONTENT_MOTION,
  initializeAboutContentMotion,
} from "./about-content-motion";

import {
  SERVICES_MOTION,
  initializeServicesMotion,
} from "../services/services-motion";

import {
  METHODOLOGY_MOTION,
  initializeMethodologyMotion,
} from "../methodology/methodology-motion";

import {
  TRUSTED_CLIENTS_MOTION,
  initializeTrustedClientsReveal,
} from "../trustedClients/trustedClients-motion";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* =========================================
   AYUSH — MASTER SCROLL CONTROLLER

   0 = Homepage
   1 = About Us 01
   2 = About Us 02
   3 = Our Services
   4 = Why Choose Us
   5 = Founder Introduction
   6 = Founder Profile
   7 = Our Methodology
   8 = Trusted Clients

   FOOTER:
   Independent native scroll section.
========================================= */

export const ABOUT_SCROLL_SEGMENTS = 8;

/* =========================================
   MASTER ANIMATION CONTROLS
========================================= */

const ABOUT_MOTION = {
  scroll: {
    distance: 0.85,

    forwardDuration: 1.6,
    reverseDuration: 1.6,

    ease: "power2.inOut",

    wheelThreshold: 12,
    wheelReverseThreshold: 36,
    touchThreshold: 25,

    gestureIdleDelay: 180,
    settleDelay: 180,

    tolerance: 2,
    markers: false,
  },

  parallax: {
    homeTravel: 29,

    homeScale: 0.965,

    copyTravel: 0.06,
    wordmarkTravel: 0.03,

    aboutHeadingTravel: 0.08,
    aboutCopyTravel: 0.13,

    aboutContentStart: 0.22,
  },

  background: {
    initialScale: 1.1,
    initialY: 3,

    duration: 0.95,

    ease: "power2.out",
  },

  heading: {
    start: 0.48,
    duration: 0.435,

    ease: "power4.out",
  },

  signature: {
    start: 0.65,
    duration: 0.35,
    distance: 18,

    ease: "power3.out",
  },
};

/* =========================================
   SERVICES -> WHY CHOOSE US
========================================= */

export const CONTENT_EXCHANGE_MOTION = {
  forwardDuration: 1.2,
  reverseDuration: 1.2,

  ease: "none",

  heading: {
    start: 0,
    end: 0.4,
    travel: 15,
  },

  cards: {
    start: 0,
    duration: 0.38,
    stagger: 0.035,
    travel: 12,
  },

  canvas: {
    start: 0.25,
    end: 0.78,
  },

  company: {
    start: 0.2,
    end: 1,
  },
};

/* =========================================
   NAVIGATION CONFIGURATION

   Footer navigation uses these same
   logical scroll destinations.
========================================= */

const NAVIGATION_STOPS: Record<string, number> = {
  "#home": 0,
  "#about": 1,
  "#services": 3,
  "#experts": 6,
  "#founder-profile-title": 6,
  "#methodology": 7,
  "#trusted-clients": 8,
};

/* =========================================
   TYPES
========================================= */

type AboutMotionElements = {
  section: HTMLElement;
  stage: HTMLElement;
  background: HTMLElement;
  headingWords: HTMLElement[];
  signature: HTMLElement;
};

type ScrollDirection = 1 | -1;

type TouchGesture = {
  startX: number;
  startY: number;
  consumed: boolean;
};

type SavedProperty = {
  property: string;
  value: string;
  priority: string;
};

/* =========================================
   UTILITIES
========================================= */

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smooth(value: number) {
  const progress = clamp(value);

  return progress * progress * (3 - 2 * progress);
}

function phase(progress: number, start: number, end: number) {
  return smooth((progress - start) / Math.max(0.00001, end - start));
}

function remap(progress: number, start: number, end: number) {
  return clamp((progress - start) / Math.max(0.00001, end - start));
}

function saveProperties(
  element: HTMLElement,
  properties: string[],
): SavedProperty[] {
  return properties.map((property) => ({
    property,

    value: element.style.getPropertyValue(property),

    priority: element.style.getPropertyPriority(property),
  }));
}

function restoreProperties(element: HTMLElement, properties: SavedProperty[]) {
  properties.forEach(({ property, value, priority }) => {
    if (value) {
      element.style.setProperty(property, value, priority);
    } else {
      element.style.removeProperty(property);
    }
  });
}

/* =========================================
   INITIALIZE MASTER SCROLL CONTROLLER
========================================= */

export function initializeAboutMotion({
  section,
  stage,
  background,
  headingWords,
  signature,
}: AboutMotionElements) {
  const trackElement = section.closest<HTMLElement>(".ayush-cascade-track");

  const homepage = trackElement?.querySelector<HTMLElement>(".landing-page");

  const homeBackground = homepage?.querySelector<HTMLElement>(
    ".landing-background",
  );

  const homeContent = homepage?.querySelector<HTMLElement>(".landing-content");

  const servicesElement = section.querySelector<HTMLElement>(".services-stage");

  const companyElement =
    section.querySelector<HTMLElement>(".company-overview");

  const founderElement = section.querySelector<HTMLElement>(
    ".about-unit-two.founder-stage",
  );

  const methodologyElement =
    section.querySelector<HTMLElement>(".methodology-stage");

  const trustedClientsElement = section.querySelector<HTMLElement>(
    ".trusted-clients-stage",
  );

  const headingElement =
    headingWords[0]?.closest<HTMLElement>(".about-heading");

  const expansion = stage.querySelector<HTMLElement>(".about-expansion");

  /* VALIDATE REQUIRED ELEMENTS */

  if (
    !trackElement ||
    !homepage ||
    !homeBackground ||
    !homeContent ||
    !servicesElement ||
    !companyElement ||
    !founderElement ||
    !methodologyElement ||
    !trustedClientsElement ||
    !headingElement ||
    !expansion
  ) {
    console.warn("AYUSH: Required scroll animation elements are missing.");

    return () => {};
  }

  const track: HTMLElement = trackElement;

  const services: HTMLElement = servicesElement;

  const company: HTMLElement = companyElement;

  const founder: HTMLElement = founderElement;

  const methodology: HTMLElement = methodologyElement;

  const trustedClients: HTMLElement = trustedClientsElement;

  const heading: HTMLElement = headingElement;

  /* =======================================
     LAYERED PARALLAX ELEMENTS
  ======================================= */

  const home: HTMLElement = homepage;

  const heroBackground: HTMLElement = homeBackground;

  const heroContent: HTMLElement = homeContent;

  const homeLayers: HTMLElement[] = [heroBackground, heroContent];

  const viewport = home.parentElement;

  if (!viewport) {
    return () => {};
  }

  const stickyViewport: HTMLElement = viewport;

  const heroCopy = home.querySelector<HTMLElement>(".landing-editorial-copy");

  const heroWordmark = home.querySelector<HTMLElement>(
    ".landing-kinetic-wordmark",
  );

  const aboutIntro = stage.querySelector<HTMLElement>(".about-intro");

  /* =======================================
     SERVICES CONTENT EXCHANGE
  ======================================= */

  const servicesHeader =
    services.querySelector<HTMLElement>(".services-header");

  const servicesTiles = Array.from(
    services.querySelectorAll<HTMLElement>(".services-tile"),
  );

  const exchangeElements: HTMLElement[] = [
    ...(servicesHeader ? [servicesHeader] : []),

    ...servicesTiles,
  ];

  /* =======================================
     EXISTING PHYSICAL PANELS

     Footer remains outside this array.
  ======================================= */

  const panels: HTMLElement[] = [
    stage,
    services,
    company,
    founder,
    methodology,
    trustedClients,
  ];

  const segmentCount = ABOUT_SCROLL_SEGMENTS;

  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    const config = ABOUT_MOTION.scroll;

    const exchangeConfig = CONTENT_EXCHANGE_MOTION;

    const clientsConfig = TRUSTED_CLIENTS_MOTION;

    const html = document.documentElement;

    let disposed = false;

    let master: ScrollTrigger | null = null;

    let recoveryFrame: number | null = null;

    let lastLogicalPosition = -1;

    let scrollTween: gsap.core.Tween | null = null;

    let pendingDirection: ScrollDirection | null = null;

    let wheelTravel = 0;

    let wheelDirection: ScrollDirection = 1;

    let wheelConsumed = false;

    let wheelReverseTravel = 0;

    const touchDevice = navigator.maxTouchPoints > 0;

    let viewportWidth = stickyViewport.clientWidth;

    let viewportHeight = stickyViewport.clientHeight;

    let destinationIndex: number | null = null;

    let wheelTimer: number | undefined;

    let settleTimer: number | undefined;

    let pointerHeld = false;

    let touchGesture: TouchGesture | null = null;

    let parallaxBackdropActive = false;

    let contentExchangeActive = false;

    let methodologyRevealActive = false;

    let homeParallaxActive = false;

    const events = new AbortController();

    /* ===================================
         SAVE ORIGINAL HOMEPAGE STYLES
      =================================== */

    const originalHomeStyles = homeLayers.map((layer) =>
      saveProperties(layer, [
        "clip-path",
        "-webkit-clip-path",
        "visibility",
        "opacity",
        "will-change",
        "translate",
        "scale",
        "transform-origin",
        "z-index",
      ]),
    );

    const originalHomeStack = saveProperties(home, ["isolation", "z-index"]);

    const originalAboutStack = saveProperties(section, [
      "translate",
      "z-index",
      "will-change",
    ]);

    const originalViewportStyles = saveProperties(stickyViewport, [
      "isolation",
      "background-color",
      "background-image",
      "background-position",
      "background-size",
      "background-repeat",
      "touch-action",
    ]);

    const parallaxTextLayers = [
      heroCopy,
      heroWordmark,
      heading,
      aboutIntro,
    ].filter((element): element is HTMLElement => element !== null);

    const originalParallaxTextStyles = parallaxTextLayers.map((element) =>
      saveProperties(element, ["translate", "opacity"]),
    );

    const originalHeroInert = heroContent.inert;

    /* ===================================
         SAVE EXISTING PANEL STYLES
      =================================== */

    const originalPanelStyles = panels.map((panel) =>
      saveProperties(panel, [
        "visibility",
        "transform",
        "transform-origin",
        "z-index",
        "box-shadow",
        "clip-path",
        "-webkit-clip-path",
        "will-change",
        "pointer-events",
        "opacity",
      ]),
    );

    const originalTrackStyles = saveProperties(track, [
      "--ayush-home-mask",
      "--ayush-scroll-length",
      "--ayush-curtain-length",
    ]);

    const originalSectionStyles = saveProperties(section, [
      "--about-parallax-backdrop",
      "background-color",
      "background-image",
    ]);

    const originalExchangeStyles = exchangeElements.map((element) =>
      saveProperties(element, ["opacity", "transform", "will-change"]),
    );

    const originalCompanyOpacity = saveProperties(company, ["opacity"]);

    const originalMethodologyOpacity = saveProperties(methodology, ["opacity"]);

    const originalServicesInert = services.inert;

    const originalMethodologyInert = methodology.inert;

    const originalTrustedClientsInert = trustedClients.inert;

    const originalCovered = stage.hasAttribute("data-about-covered");

    /* ===================================
         SHARED STICKY SCROLL STRUCTURE
      =================================== */

    track.style.setProperty(
      "--ayush-scroll-length",
      `${config.distance * segmentCount * 100}svh`,
    );

    track.style.setProperty(
      "--ayush-curtain-length",
      `${config.distance * 100}svh`,
    );

    track.classList.add("ayush-cascade-ready");

    /* ===================================
         FOOTER COMPATIBILITY

         Resolve the independently rendered
         Monumental Wordmark footer.
      =================================== */

    function getFooter() {
      const footer = document.getElementById("contact");

      if (!footer || track.contains(footer)) {
        return null;
      }

      return footer;
    }

    /* ===================================
         MOBILE TOUCH HANDOFF

         Existing cascade:
         Controlled vertical swipes.

         Final Trusted Clients stop:
         Allow native vertical scrolling
         into the independent footer.
      =================================== */

    function enableTouchInput(allowNativeVertical = false) {
      if (!touchDevice || !CSS.supports("touch-action", "pan-x pinch-zoom")) {
        return;
      }

      const touchAction = allowNativeVertical
        ? "manipulation"
        : "pan-x pinch-zoom";

      if (
        stickyViewport.style.getPropertyValue("touch-action") !== touchAction
      ) {
        stickyViewport.style.setProperty("touch-action", touchAction);
      }
    }

    enableTouchInput();

    viewportWidth = stickyViewport.clientWidth;

    viewportHeight = stickyViewport.clientHeight;

    /* ===================================
         INITIALIZE EXISTING VISUAL MODULES
      =================================== */

    const aboutContentMotion = initializeAboutContentMotion(stage, heading);

    const servicesMotion = initializeServicesMotion(services);

    const companyMotion = initializeCompanyMotion(company);

    const founderMotion = initializeFounderMotion(founder);

    const founderEntrance = initializeFounderEntrance(founder, company);

    const methodologyMotion = initializeMethodologyMotion(methodology, founder);

    const trustedClientsReveal = initializeTrustedClientsReveal(trustedClients);

    /* ===================================
         EXISTING PARALLAX BACKDROP
      =================================== */

    function setParallaxBackdrop(active: boolean) {
      if (parallaxBackdropActive === active) {
        return;
      }

      parallaxBackdropActive = active;

      if (active) {
        section.style.setProperty("background-color", "#f5f4ef");

        section.style.setProperty("background-image", "none");

        section.style.setProperty("--about-parallax-backdrop", "#f5f4ef");
      } else {
        restoreProperties(section, originalSectionStyles);
      }
    }

    /* ===================================
         RESTORE CONTENT EXCHANGE
      =================================== */

    function restoreContentExchange() {
      if (!contentExchangeActive) return;

      contentExchangeActive = false;

      exchangeElements.forEach((element, index) => {
        restoreProperties(element, originalExchangeStyles[index]);
      });

      restoreProperties(company, originalCompanyOpacity);
    }

    /* ===================================
         SERVICES -> WHY CHOOSE US
      =================================== */

    function renderContentExchange(value: number) {
      const progress = clamp(value);

      contentExchangeActive = true;

      const headingProgress = phase(
        progress,
        exchangeConfig.heading.start,
        exchangeConfig.heading.end,
      );

      if (servicesHeader) {
        const headingY = -exchangeConfig.heading.travel * headingProgress;

        servicesHeader.style.opacity = String(1 - headingProgress);

        servicesHeader.style.transform = `translate3d(0, ${headingY.toFixed(4)}%, 0)`;

        servicesHeader.style.willChange = "transform, opacity";
      }

      servicesTiles.forEach((tile, index) => {
        const start =
          exchangeConfig.cards.start + index * exchangeConfig.cards.stagger;

        const end = start + exchangeConfig.cards.duration;

        const tileProgress = phase(progress, start, end);

        const tileY = -exchangeConfig.cards.travel * tileProgress;

        tile.style.opacity = String(1 - tileProgress);

        tile.style.transform = `translate3d(0, ${tileY.toFixed(4)}%, 0)`;

        tile.style.willChange = "transform, opacity";
      });

      const canvasProgress = phase(
        progress,
        exchangeConfig.canvas.start,
        exchangeConfig.canvas.end,
      );

      company.style.opacity = String(canvasProgress);
    }

    /* ===================================
         RESTORE METHODOLOGY
      =================================== */

    function restoreMethodologyReveal() {
      if (!methodologyRevealActive) return;

      methodologyRevealActive = false;

      restoreProperties(methodology, originalMethodologyOpacity);
    }

    /* ===================================
         MASTER PHYSICAL PANEL RENDERER

         All original transitions preserved.
      =================================== */

    function renderVerticalReveal(value: number) {
      const progress = Math.max(0, Math.min(segmentCount - 1, value));

      const panelProgress =
        progress <= 4
          ? Math.max(0, progress - 1)
          : progress <= 5
            ? 3
            : Math.min(5, progress - 2);

      const lowerIndex = Math.min(panels.length - 2, Math.floor(panelProgress));

      const upperIndex = lowerIndex + 1;

      const revealProgress = clamp(panelProgress - lowerIndex);

      const atStart = revealProgress <= 0.00001;

      const atEnd = revealProgress >= 0.99999;

      const isServicesParallax =
        lowerIndex === 0 && upperIndex === 1 && !atStart && !atEnd;

      const isContentExchange =
        lowerIndex === 1 && upperIndex === 2 && !atStart && !atEnd;

      const isFounderEntrance =
        lowerIndex === 2 && upperIndex === 3 && !atStart && !atEnd;

      const isMethodologyReveal =
        lowerIndex === 3 && upperIndex === 4 && !atStart && !atEnd;

      const isClientsRegion = lowerIndex === 4 && upperIndex === 5;

      const clientsProgress = clamp(progress - 6);

      const clientsTransitioning = isClientsRegion && !atStart && !atEnd;

      if (!isContentExchange) {
        restoreContentExchange();
      }

      if (!isMethodologyReveal) {
        restoreMethodologyReveal();
      }

      /* ABOUT US 01 -> ABOUT US 02 */

      aboutContentMotion.render(clamp(progress));

      /* ABOUT US 02 -> SERVICES */

      const servicesProgress = clamp(progress - 1);

      const servicesParallax = servicesMotion.render(servicesProgress);

      /* SERVICES -> WHY CHOOSE US */

      const exchangeProgress = clamp(progress - 2);

      const companyProgress = remap(
        exchangeProgress,
        exchangeConfig.company.start,
        exchangeConfig.company.end,
      );

      companyMotion.render(companyProgress);

      /* WHY CHOOSE US -> FOUNDER */

      const founderMask = founderEntrance.render(clamp(progress - 3));

      /* SHARED FOUNDER PORTRAIT */

      founderMotion.render(clamp(progress - 4));

      /* FOUNDER -> METHODOLOGY */

      const methodologyProgress = clamp(progress - 5);

      const methodologyOpacity = methodologyMotion.render(methodologyProgress);

      /* METHODOLOGY -> TRUSTED CLIENTS */

      const clientsTravel = trustedClientsReveal.render(clientsProgress);

      const methodologyExitY = -clientsConfig.sectionHeight * clientsTravel;

      const clientsEntranceY = (1 - clientsTravel) * 100;

      setParallaxBackdrop(isServicesParallax);

      /* =================================
           PHYSICAL PANEL STATES
        ================================= */

      panels.forEach((panel, index) => {
        const isLower = index === lowerIndex;

        const isUpper = index === upperIndex;

        const keepMethodologyVisible = isClientsRegion && index === 4;

        const isVisible =
          (isLower && !atEnd) ||
          (isUpper && !atStart) ||
          keepMethodologyVisible;

        let zIndex = index + 1;

        let mask = "none";

        let transform = "none";

        let transformOrigin = "center center";

        let willChange = "auto";

        if (isServicesParallax) {
          if (index === 0) {
            zIndex = 1;

            transform = servicesParallax.outgoingTransform;

            transformOrigin = "center center";

            willChange = "transform";
          }

          if (index === 1) {
            zIndex = 2;

            transform = servicesParallax.incomingTransform;

            willChange = "transform";
          }
        } else if (isContentExchange) {
          if (index === 1) {
            zIndex = 2;
          }

          if (index === 2) {
            zIndex = 3;

            willChange = "opacity";
          }
        } else if (isFounderEntrance && index === 3) {
          mask = founderMask;

          willChange = "clip-path";
        } else if (isMethodologyReveal) {
          if (index === 3) {
            zIndex = 4;
          }

          if (index === 4) {
            zIndex = 5;

            willChange = "opacity";
          }
        } else if (isClientsRegion) {
          if (index === 4) {
            zIndex = 5;

            transform =
              clientsProgress > 0
                ? `translate3d(0, ${methodologyExitY.toFixed(5)}%, 0)`
                : "none";

            willChange = clientsTransitioning ? "transform" : "auto";
          }

          if (index === 5) {
            zIndex = 6;

            transformOrigin = "center bottom";

            transform =
              clientsProgress >= 1
                ? "none"
                : `translate3d(0, ${clientsEntranceY.toFixed(5)}%, 0)`;

            willChange = clientsTransitioning ? "transform" : "auto";
          }
        }

        panel.style.zIndex = String(zIndex);

        panel.style.visibility = isVisible ? "visible" : "hidden";

        panel.style.transformOrigin = transformOrigin;

        panel.style.transform = transform;

        panel.style.boxShadow = "none";

        panel.style.clipPath = mask;

        panel.style.setProperty("-webkit-clip-path", mask);

        panel.style.willChange = willChange;

        panel.style.pointerEvents = isVisible ? "" : "none";
      });

      /* CONTENT EXCHANGE */

      if (isContentExchange) {
        renderContentExchange(exchangeProgress);

        company.style.pointerEvents = "none";
      }

      /* METHODOLOGY REVEAL */

      if (isMethodologyReveal) {
        methodologyRevealActive = true;

        methodology.style.opacity = String(methodologyOpacity);

        founder.style.pointerEvents = "none";

        methodology.style.pointerEvents = "none";
      }

      /* SERVICES INTERACTION */

      const servicesInteractive = Math.abs(progress - 2) <= 0.00001;

      services.inert = !servicesInteractive;

      services.style.pointerEvents = servicesInteractive ? "auto" : "none";

      /* METHODOLOGY INTERACTION */

      const methodologyInteractive = Math.abs(progress - 6) <= 0.00001;

      methodology.inert = !methodologyInteractive;

      methodology.style.pointerEvents = methodologyInteractive
        ? "auto"
        : "none";

      /* TRUSTED CLIENTS INTERACTION */

      const clientsInteractive = Math.abs(progress - 7) <= 0.00001;

      trustedClients.inert = !clientsInteractive;

      trustedClients.style.pointerEvents = clientsInteractive ? "auto" : "none";

      /* BACKGROUND VIDEO CONTROL */

      const covered = panelProgress >= 0.99999;

      if (stage.hasAttribute("data-about-covered") !== covered) {
        stage.toggleAttribute("data-about-covered", covered);
      }
    }

    /* ===================================
         RESTORE HOMEPAGE PARALLAX
      =================================== */

    function restoreHomeParallax() {
      restoreProperties(home, originalHomeStack);

      restoreProperties(section, originalAboutStack);

      restoreProperties(stickyViewport, originalViewportStyles);

      if (!disposed) {
        enableTouchInput();
      }

      homeLayers.forEach((layer, index) => {
        restoreProperties(layer, originalHomeStyles[index]);
      });

      parallaxTextLayers.forEach((layer, index) => {
        restoreProperties(layer, originalParallaxTextStyles[index]);
      });

      heroContent.inert = originalHeroInert;

      homeParallaxActive = false;
    }

    /* ===================================
         HOMEPAGE -> ABOUT US 01

         EXISTING LAYERED PARALLAX
      =================================== */

    function renderHomeParallax(value: number) {
      const progress = clamp(value);

      const motion = ABOUT_MOTION.parallax;

      const complete = progress >= 1;

      const active = progress > 0 && !complete;

      /* START / END STATES */

      if (!active) {
        if (homeParallaxActive) {
          restoreHomeParallax();
        }

        homeLayers.forEach((layer, index) => {
          restoreProperties(layer, originalHomeStyles[index]);

          if (complete) {
            layer.style.visibility = "hidden";

            layer.style.opacity = "0";
          }
        });

        heroContent.inert = complete || originalHeroInert;

        track.style.setProperty("--ayush-home-mask", "inset(0%)");

        return;
      }

      /* INITIALIZE TEMPORARY LAYERING */

      if (!homeParallaxActive) {
        const backgroundStyles = getComputedStyle(heroBackground);

        stickyViewport.style.isolation = "isolate";

        stickyViewport.style.backgroundColor = backgroundStyles.backgroundColor;

        stickyViewport.style.backgroundImage = backgroundStyles.backgroundImage;

        stickyViewport.style.backgroundPosition =
          backgroundStyles.backgroundPosition;

        stickyViewport.style.backgroundSize = backgroundStyles.backgroundSize;

        stickyViewport.style.backgroundRepeat =
          backgroundStyles.backgroundRepeat;

        home.style.isolation = "auto";

        home.style.zIndex = "auto";

        heroBackground.style.zIndex = "0";

        heroContent.style.zIndex = "1";

        section.style.zIndex = "2";

        section.style.willChange = "translate";

        homeParallaxActive = true;
      }

      track.style.setProperty("--ayush-home-mask", "inset(0%)");

      /* OUTGOING HOMEPAGE */

      const scale = 1 + (motion.homeScale - 1) * progress;

      homeLayers.forEach((layer) => {
        layer.style.visibility = "visible";

        layer.style.opacity = "1";

        layer.style.clipPath = "none";

        layer.style.setProperty("-webkit-clip-path", "none");

        layer.style.transformOrigin = "center center";

        layer.style.setProperty(
          "translate",
          `0 ${-motion.homeTravel * progress}%`,
        );

        layer.style.setProperty("scale", String(scale));

        layer.style.willChange = "translate, scale";
      });

      heroContent.inert = true;

      /* INCOMING ABOUT US */

      section.style.setProperty("translate", `0 ${(1 - progress) * 100}%`);

      /* RESPONSIVE PARALLAX DISTANCES */

      const width = stage.clientWidth;

      const height = stage.clientHeight;

      const distance = (ratio: number) =>
        Math.min(width * ratio, height * 0.22);

      const settle = phase(progress, motion.aboutContentStart, 1);

      /* HOMEPAGE HEADLINE */

      heroCopy?.style.setProperty(
        "translate",
        `0 ${-distance(motion.copyTravel) * progress}px`,
      );

      /* HOMEPAGE WORDMARK */

      heroWordmark?.style.setProperty(
        "translate",
        `0 ${-distance(motion.wordmarkTravel) * progress}px`,
      );

      /* ABOUT US HEADING */

      heading.style.setProperty(
        "translate",
        `0 ${distance(motion.aboutHeadingTravel) * (1 - settle)}px`,
      );

      /* ABOUT US INTRO */

      aboutIntro?.style.setProperty(
        "translate",
        `0 ${distance(motion.aboutCopyTravel) * (1 - settle)}px`,
      );

      aboutIntro?.style.setProperty("opacity", String(settle));
    }

    /* ===================================
         EXISTING ABOUT US REVEAL TIMELINE
      =================================== */

    gsap.set(background, {
      scale: ABOUT_MOTION.background.initialScale,

      y: 0,

      yPercent: ABOUT_MOTION.background.initialY,

      transformOrigin: "center center",

      force3D: true,
    });

    gsap.set(heading, {
      clipPath: "inset(0% 100% 0% 0%)",
    });

    gsap.set(signature, {
      y: ABOUT_MOTION.signature.distance,

      autoAlpha: 0,
    });

    const homeTimeline = gsap.timeline({
      paused: true,

      defaults: {
        ease: "none",
      },
    });

    homeTimeline.to(
      background,
      {
        scale: 1,

        y: 0,

        yPercent: 0,

        duration: ABOUT_MOTION.background.duration,

        ease: ABOUT_MOTION.background.ease,
      },
      0,
    );

    homeTimeline.to(
      heading,
      {
        clipPath: "inset(0% 0% 0% 0%)",

        duration: ABOUT_MOTION.heading.duration,

        ease: ABOUT_MOTION.heading.ease,
      },
      ABOUT_MOTION.heading.start,
    );

    homeTimeline.to(
      signature,
      {
        y: 0,

        autoAlpha: 1,

        duration: ABOUT_MOTION.signature.duration,

        ease: ABOUT_MOTION.signature.ease,
      },
      ABOUT_MOTION.signature.start,
    );

    /* ===================================
         CONTROLLER AVAILABILITY
      =================================== */

    function isControllerAvailable() {
      return (
        !disposed && !document.hidden && !html.classList.contains("is-loading")
      );
    }

    /* ===================================
         SCROLL BOUNDARIES

         The footer is intentionally excluded
         from the eight logical scroll stops.
      =================================== */

    function getScrollBounds(trigger = master) {
      if (!trigger) return null;

      const maxScroll = ScrollTrigger.maxScroll(window);

      const start = Math.max(0, trigger.start);

      const end = Math.min(maxScroll, trigger.end);

      if (end <= start) return null;

      return {
        start,

        end,

        distance: end - start,
      };
    }

    /* ===================================
         SINGLE SOURCE OF TRUTH

         NEW:
         Native footer touch-scroll handoff.
      =================================== */

    function syncFromScroll(force = false, trigger = master) {
      if (!isControllerAvailable() || !trigger) {
        return;
      }

      const bounds = getScrollBounds(trigger);

      if (!bounds) return;

      const raw =
        clamp((window.scrollY - bounds.start) / bounds.distance) * segmentCount;

      const nearest = Math.round(raw);

      const pixelsPerSegment = bounds.distance / segmentCount;

      const logical =
        Math.abs(raw - nearest) * pixelsPerSegment <= config.tolerance
          ? nearest
          : raw;

      if (!force && logical === lastLogicalPosition) {
        return;
      }

      const firstSegment = clamp(logical);

      /* ORIGINAL ABOUT REVEAL */

      homeTimeline.progress(firstSegment, true);

      /* EXISTING SUBSEQUENT SECTIONS */

      renderVerticalReveal(Math.max(0, logical - 1));

      /* EXISTING LAYERED PARALLAX */

      renderHomeParallax(firstSegment);

      /* ===============================
           NEW — FOOTER TOUCH HANDOFF

           At Trusted Clients, restore
           native vertical scrolling.

           When scrolling back into the
           cascade, restore controlled
           GSAP touch behaviour.
        =============================== */

      const reachedFinalStop = logical >= segmentCount - 0.00001;

      enableTouchInput(reachedFinalStop && Boolean(getFooter()));

      lastLogicalPosition = logical;
    }

    /* ===================================
         MASTER SCROLLTRIGGER
      =================================== */

    master = ScrollTrigger.create({
      id: "ayush-layered-parallax",

      trigger: track,

      start: "top top",

      end: "clamp(bottom bottom)",

      markers: config.markers,

      onUpdate: (self) => {
        syncFromScroll(false, self);
      },

      onRefresh: (self) => {
        syncFromScroll(true, self);
      },
    });

    /* ===================================
         LOGICAL SCROLL STOPS
      =================================== */

    function getStops() {
      const bounds = getScrollBounds();

      if (!bounds) return null;

      return Array.from(
        {
          length: segmentCount + 1,
        },
        (_, index) =>
          Math.round(bounds.start + (bounds.distance * index) / segmentCount),
      );
    }

    function getDestination(direction: ScrollDirection) {
      const stops = getStops();

      if (!stops) return null;

      const current = window.scrollY;

      if (direction === 1) {
        const index = stops.findIndex(
          (stop) => stop > current + config.tolerance,
        );

        if (index < 0) {
          return null;
        }

        return {
          position: stops[index],

          segment: index - 1,
        };
      }

      for (let index = stops.length - 1; index >= 0; index--) {
        if (stops[index] < current - config.tolerance) {
          return {
            position: stops[index],

            segment: index,
          };
        }
      }

      return null;
    }

    /* ===================================
         TRANSITION VALIDATION

         Scrolling beyond the final cascade
         stop is handled natively.
      =================================== */

    function canTransition(direction: ScrollDirection) {
      if (!isControllerAvailable()) {
        return false;
      }

      const bounds = getScrollBounds();

      if (!bounds) return false;

      const current = window.scrollY;

      const tolerance = config.tolerance;

      if (
        current < bounds.start - tolerance ||
        current > bounds.end + tolerance
      ) {
        return false;
      }

      return direction === 1
        ? current < bounds.end - tolerance
        : current > bounds.start + tolerance;
    }

    /* ===================================
         ORIGINAL SCROLL BUFFER
      =================================== */

    function clearSettleTimer() {
      if (settleTimer !== undefined) {
        window.clearTimeout(settleTimer);

        settleTimer = undefined;
      }
    }

    function resetWheelGesture() {
      if (wheelTimer !== undefined) {
        window.clearTimeout(wheelTimer);

        wheelTimer = undefined;
      }

      wheelTravel = 0;

      wheelConsumed = false;

      wheelReverseTravel = 0;

      pendingDirection = null;
    }

    function refreshWheelGesture() {
      if (wheelTimer !== undefined) {
        window.clearTimeout(wheelTimer);
      }

      wheelTimer = window.setTimeout(() => {
        wheelTimer = undefined;

        wheelTravel = 0;

        wheelConsumed = false;

        wheelReverseTravel = 0;

        if (!scrollTween) {
          scheduleNativeSettle();
        }
      }, config.gestureIdleDelay);
    }

    function stopTransition() {
      clearSettleTimer();

      const activeTween = scrollTween;

      scrollTween = null;

      pendingDirection = null;

      destinationIndex = null;

      activeTween?.kill();
    }

    /* ===================================
         ONE SCROLL = ONE FULL TRANSITION

         Existing individual timings remain
         unchanged in both directions.
      =================================== */

    function transitionTo(direction: ScrollDirection) {
      if (!isControllerAvailable()) {
        return;
      }

      if (scrollTween) {
        pendingDirection = direction;

        return;
      }

      if (!canTransition(direction)) {
        return;
      }

      const next = getDestination(direction);

      if (!next) return;

      clearSettleTimer();

      const destination = next.position;

      destinationIndex = next.segment + (direction === 1 ? 1 : 0);

      const motion =
        next.segment === 0
          ? ABOUT_MOTION.scroll
          : next.segment === 1
            ? ABOUT_CONTENT_MOTION
            : next.segment === 2
              ? SERVICES_MOTION
              : next.segment === 3
                ? CONTENT_EXCHANGE_MOTION
                : next.segment === 4
                  ? FOUNDER_MOTION.entrance
                  : next.segment === 5
                    ? FOUNDER_MOTION
                    : next.segment === 6
                      ? METHODOLOGY_MOTION
                      : TRUSTED_CLIENTS_MOTION;

      const duration =
        direction === 1 ? motion.forwardDuration : motion.reverseDuration;

      const tween = gsap.to(window, {
        scrollTo: {
          y: destination,

          autoKill: false,
        },

        duration,

        ease: motion.ease,

        overwrite: "auto",

        onUpdate: () => {
          ScrollTrigger.update();

          syncFromScroll();
        },

        onComplete: () => {
          if (scrollTween !== tween) {
            return;
          }

          scrollTween = null;

          const currentStop =
            destinationIndex === null
              ? destination
              : (getStops()?.[destinationIndex] ?? destination);

          destinationIndex = null;

          window.scrollTo(0, currentStop);

          ScrollTrigger.update();

          syncFromScroll(true);

          const queued = pendingDirection;

          pendingDirection = null;

          if (queued !== null && canTransition(queued)) {
            transitionTo(queued);

            if (scrollTween) {
              return;
            }
          }

          scheduleNativeSettle();
        },

        onInterrupt: () => {
          if (scrollTween !== tween) {
            return;
          }

          scrollTween = null;

          destinationIndex = null;

          resetWheelGesture();

          syncFromScroll(true);

          scheduleNativeSettle();
        },
      });

      scrollTween = tween;
    }

    /* ===================================
         NESTED SCROLL COMPATIBILITY

         data-native-scroll also supports
         the Monumental Wordmark footer.
      =================================== */

    function shouldIgnoreInput(event: Event, direction: ScrollDirection) {
      for (const node of event.composedPath()) {
        if (!(node instanceof HTMLElement)) {
          continue;
        }

        if (node === document.body || node === html) {
          break;
        }

        if (
          node.matches(
            "input, textarea, select, [contenteditable='true'], [role='dialog'], .ape-menu-panel, [data-native-scroll]",
          ) ||
          node.isContentEditable
        ) {
          return true;
        }

        const style = window.getComputedStyle(node);

        const scrollable = /auto|scroll|overlay/.test(style.overflowY);

        if (!scrollable) {
          continue;
        }

        if (node.scrollHeight <= node.clientHeight + 1) {
          continue;
        }

        const canScrollUp = node.scrollTop > 1;

        const canScrollDown =
          node.scrollTop + node.clientHeight < node.scrollHeight - 1;

        if (
          (direction === -1 && canScrollUp) ||
          (direction === 1 && canScrollDown) ||
          style.overscrollBehaviorY === "contain" ||
          style.overscrollBehaviorY === "none"
        ) {
          return true;
        }
      }

      return false;
    }

    /* ===================================
         MOUSE AND TRACKPAD CONTROLLER
      =================================== */

    function handleWheel(event: WheelEvent) {
      if (
        !isControllerAvailable() ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        return;
      }

      let delta = event.deltaY;

      if (event.deltaMode === 1) {
        delta *= 16;
      }

      if (event.deltaMode === 2) {
        delta *= window.innerHeight;
      }

      if (Math.abs(delta) < 0.1) {
        return;
      }

      const direction: ScrollDirection = delta > 0 ? 1 : -1;

      if (shouldIgnoreInput(event, direction)) {
        return;
      }

      /* ===============================
           NATIVE FOOTER SCROLL

           Do not capture wheel input
           beyond the cascade boundary.
        =============================== */

      if (!event.cancelable || (!scrollTween && !canTransition(direction))) {
        return;
      }

      event.preventDefault();

      clearSettleTimer();

      const magnitude = Math.abs(delta);

      refreshWheelGesture();

      if (direction !== wheelDirection) {
        if (wheelConsumed) {
          wheelReverseTravel += magnitude;

          if (wheelReverseTravel < config.wheelReverseThreshold) {
            return;
          }

          wheelTravel = wheelReverseTravel;

          wheelConsumed = false;
        } else {
          wheelTravel = magnitude;
        }

        wheelDirection = direction;

        wheelReverseTravel = 0;
      } else {
        wheelReverseTravel = 0;

        if (wheelConsumed) {
          return;
        }

        wheelTravel += magnitude;
      }

      if (wheelTravel < config.wheelThreshold) {
        return;
      }

      wheelConsumed = true;

      wheelTravel = 0;

      transitionTo(direction);
    }

    /* ===================================
         MOBILE TOUCH CONTROLLER
      =================================== */

    function handleTouchStart(event: TouchEvent) {
      touchGesture = null;

      if (!isControllerAvailable() || event.touches.length !== 1) {
        return;
      }

      if (!event.composedPath().includes(stickyViewport)) {
        return;
      }

      if (
        event
          .composedPath()
          .some(
            (node) =>
              node instanceof HTMLElement &&
              node.matches(
                "input, textarea, select, [contenteditable], [role='dialog'], .ape-menu-panel, [data-native-scroll]",
              ),
          )
      ) {
        return;
      }

      const touch = event.touches[0];

      touchGesture = {
        startX: touch.clientX,

        startY: touch.clientY,

        consumed: false,
      };

      clearSettleTimer();
    }

    function handleTouchMove(event: TouchEvent) {
      if (event.touches.length !== 1) {
        touchGesture = null;

        return;
      }

      if (!touchGesture || !isControllerAvailable()) {
        return;
      }

      if (touchGesture.consumed) {
        if (event.cancelable) {
          event.preventDefault();
        }

        return;
      }

      const touch = event.touches[0];

      const deltaX = touchGesture.startX - touch.clientX;

      const deltaY = touchGesture.startY - touch.clientY;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (Math.abs(deltaX) >= 12) {
          touchGesture = null;
        }

        return;
      }

      if (deltaY === 0) {
        return;
      }

      const direction: ScrollDirection = deltaY > 0 ? 1 : -1;

      if (shouldIgnoreInput(event, direction)) {
        touchGesture = null;

        return;
      }

      /* ===============================
           TRUSTED CLIENTS -> FOOTER

           Permit the browser to handle
           normal mobile scrolling.
        =============================== */

      if (!scrollTween && !canTransition(direction)) {
        touchGesture = null;

        return;
      }

      if (!event.cancelable) {
        touchGesture = null;

        return;
      }

      event.preventDefault();

      if (Math.abs(deltaY) < config.touchThreshold) {
        return;
      }

      touchGesture.consumed = true;

      transitionTo(direction);
    }

    function handleTouchEnd() {
      touchGesture = null;

      scheduleNativeSettle();
    }

    /* ===================================
         KEYBOARD NAVIGATION
      =================================== */

    function handleKeyDown(event: KeyboardEvent) {
      if (
        !isControllerAvailable() ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      ) {
        return;
      }

      let direction: ScrollDirection | null = null;

      switch (event.key) {
        case "ArrowDown":
        case "PageDown":
          direction = 1;
          break;

        case "ArrowUp":
        case "PageUp":
          direction = -1;
          break;

        case " ":
          direction = event.shiftKey ? -1 : 1;

          break;

        default:
          return;
      }

      const target = event.target;

      if (
        target instanceof HTMLElement &&
        target.closest("button, a, input, textarea, select, [contenteditable]")
      ) {
        return;
      }

      if (shouldIgnoreInput(event, direction)) {
        return;
      }

      if (!scrollTween && !canTransition(direction)) {
        return;
      }

      event.preventDefault();

      if (event.repeat) {
        return;
      }

      transitionTo(direction);
    }

    /* ===================================
         NATIVE SCROLL SETTLEMENT

         Never snap the user out of the
         independent footer.
      =================================== */

    function scheduleNativeSettle() {
      clearSettleTimer();

      if (
        !isControllerAvailable() ||
        scrollTween ||
        pointerHeld ||
        touchGesture ||
        wheelTimer !== undefined
      ) {
        return;
      }

      const bounds = getScrollBounds();

      const stops = getStops();

      if (!bounds || !stops) {
        return;
      }

      const current = window.scrollY;

      /* OUTSIDE CASCADE */

      if (
        current < bounds.start ||
        current > bounds.end ||
        stops.some((stop) => Math.abs(stop - current) <= config.tolerance)
      ) {
        return;
      }

      settleTimer = window.setTimeout(() => {
        settleTimer = undefined;

        if (
          scrollTween ||
          pointerHeld ||
          touchGesture ||
          wheelTimer !== undefined ||
          !isControllerAvailable()
        ) {
          return;
        }

        const currentBounds = getScrollBounds();

        const currentStops = getStops();

        if (!currentBounds || !currentStops) {
          return;
        }

        const position = window.scrollY;

        if (position <= currentBounds.start || position >= currentBounds.end) {
          return;
        }

        const nearest = currentStops.reduce((best, stop) =>
          Math.abs(stop - position) < Math.abs(best - position) ? stop : best,
        );

        if (Math.abs(nearest - position) <= config.tolerance) {
          return;
        }

        transitionTo(nearest > position ? 1 : -1);
      }, config.settleDelay);
    }

    /* ===================================
         NATIVE SCROLL SYNCHRONIZATION
      =================================== */

    function handleNativeScroll() {
      if (!isControllerAvailable()) {
        return;
      }

      syncFromScroll();

      if (!scrollTween) {
        scheduleNativeSettle();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (event.pointerType !== "touch") {
        pointerHeld = true;

        clearSettleTimer();
      }
    }

    function handlePointerUp() {
      pointerHeld = false;

      scheduleNativeSettle();
    }

    /* ===================================
         UPDATED NAVIGATION CONTROLLER

         Supports:

         Homepage navigation
         Hamburger menu navigation
         Footer navigation
         Contact CTA
         Back to top
      =================================== */

    function handleNavigationClick(event: MouseEvent) {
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

      const link = target.closest<HTMLAnchorElement>(
        [
          'a[href="#home"]',
          'a[href="#about"]',
          'a[href="#services"]',
          'a[href="#experts"]',
          'a[href="#founder-profile-title"]',
          'a[href="#methodology"]',
          'a[href="#trusted-clients"]',
          'a[href="#contact"]',
        ].join(", "),
      );

      if (!link) return;

      if (!isControllerAvailable()) {
        return;
      }

      const hash = link.hash;

      /* ===============================
           CONTACT / FOOTER NAVIGATION

           The footer is not a logical
           cascade stop.
        =============================== */

      if (hash === "#contact") {
        const footer = getFooter();

        if (!footer) {
          return;
        }

        event.preventDefault();

        stopTransition();

        resetWheelGesture();

        touchGesture = null;

        const footerPosition =
          footer.getBoundingClientRect().top + window.scrollY;

        window.scrollTo({
          top: footerPosition,

          behavior: "instant",
        });

        ScrollTrigger.update();

        syncFromScroll(true);

        return;
      }

      /* ===============================
           EXISTING CASCADE NAVIGATION
        =============================== */

      const logicalStop = NAVIGATION_STOPS[hash] ?? null;

      if (logicalStop === null) {
        return;
      }

      const stops = getStops();

      if (!stops) {
        return;
      }

      const destination = stops[logicalStop];

      if (destination === undefined) {
        return;
      }

      event.preventDefault();

      stopTransition();

      resetWheelGesture();

      touchGesture = null;

      window.scrollTo({
        top: destination,

        behavior: "instant",
      });

      ScrollTrigger.update();

      syncFromScroll(true);
    }

    /* ===================================
         ORIGINAL SCROLL STATE RECOVERY
      =================================== */

    function cancelRecovery() {
      if (recoveryFrame !== null) {
        window.cancelAnimationFrame(recoveryFrame);

        recoveryFrame = null;
      }
    }

    function suspendController() {
      cancelRecovery();

      stopTransition();

      resetWheelGesture();

      pointerHeld = false;

      touchGesture = null;
    }

    function recoverController() {
      if (!isControllerAvailable()) {
        return;
      }

      suspendController();

      recoveryFrame = window.requestAnimationFrame(() => {
        recoveryFrame = null;

        if (!isControllerAvailable()) {
          return;
        }

        ScrollTrigger.refresh();

        ScrollTrigger.update();

        syncFromScroll(true);

        scheduleNativeSettle();
      });
    }

    function handleVisibility() {
      if (document.hidden) {
        suspendController();
      } else {
        recoverController();
      }
    }

    function handleRefresh() {
      syncFromScroll(true);
    }

    function handleResize() {
      const nextWidth = stickyViewport.clientWidth;

      const nextHeight = stickyViewport.clientHeight;

      if (nextWidth === viewportWidth && nextHeight === viewportHeight) {
        return;
      }

      viewportWidth = nextWidth;

      viewportHeight = nextHeight;

      if (scrollTween || touchGesture) {
        ScrollTrigger.refresh();

        return;
      }

      recoverController();
    }

    function handleFocus() {
      if (!scrollTween && !touchGesture) {
        recoverController();
      }
    }

    function handleBlur() {
      if (!touchDevice) {
        suspendController();
      }
    }

    /* ===================================
         REGISTER EVENT LISTENERS
      =================================== */

    const signal = events.signal;

    window.addEventListener("wheel", handleWheel, {
      passive: false,
      capture: true,
      signal,
    });

    window.addEventListener("touchstart", handleTouchStart, {
      passive: true,
      capture: true,
      signal,
    });

    window.addEventListener("touchmove", handleTouchMove, {
      passive: false,
      capture: true,
      signal,
    });

    window.addEventListener("touchend", handleTouchEnd, {
      passive: true,
      signal,
    });

    window.addEventListener("touchcancel", handleTouchEnd, {
      passive: true,
      signal,
    });

    window.addEventListener("keydown", handleKeyDown, {
      signal,
    });

    window.addEventListener("scroll", handleNativeScroll, {
      passive: true,
      signal,
    });

    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
      signal,
    });

    window.addEventListener("pointerup", handlePointerUp, {
      passive: true,
      signal,
    });

    window.addEventListener("pointercancel", handlePointerUp, {
      passive: true,
      signal,
    });

    window.addEventListener("click", handleNavigationClick, {
      capture: true,
      signal,
    });

    window.addEventListener("resize", handleResize, {
      passive: true,
      signal,
    });

    window.addEventListener("blur", handleBlur, {
      signal,
    });

    window.addEventListener("focus", handleFocus, {
      signal,
    });

    window.addEventListener("pagehide", suspendController, {
      signal,
    });

    window.addEventListener("pageshow", recoverController, {
      signal,
    });

    document.addEventListener("visibilitychange", handleVisibility, {
      signal,
    });

    ScrollTrigger.addEventListener("refresh", handleRefresh);

    /* ===================================
         INITIAL STATE
      =================================== */

    ScrollTrigger.refresh();

    syncFromScroll(true);

    scheduleNativeSettle();

    void document.fonts.ready.then(() => {
      if (!disposed) {
        syncFromScroll(true);
      }
    });

    /* ===================================
         COMPLETE CONTROLLER CLEANUP

         React HMR safety.
         Restore original styles.
         Remove all temporary listeners.
      =================================== */

    return () => {
      disposed = true;

      suspendController();

      events.abort();

      ScrollTrigger.removeEventListener("refresh", handleRefresh);

      master?.kill();

      homeTimeline.kill();

      /* RESTORE TEMPORARY STYLES */

      restoreContentExchange();

      restoreMethodologyReveal();

      /* DESTROY EXISTING VISUAL MODULES */

      trustedClientsReveal.destroy();

      methodologyMotion.destroy();

      founderEntrance.destroy();

      founderMotion.destroy();

      companyMotion.destroy();

      servicesMotion.destroy();

      aboutContentMotion.destroy();

      /* RESTORE EXCHANGE STYLES */

      exchangeElements.forEach((element, index) => {
        restoreProperties(element, originalExchangeStyles[index]);
      });

      restoreProperties(company, originalCompanyOpacity);

      restoreProperties(methodology, originalMethodologyOpacity);

      contentExchangeActive = false;

      methodologyRevealActive = false;

      /* RESTORE TRACK */

      track.classList.remove("ayush-cascade-ready");

      restoreProperties(track, originalTrackStyles);

      /* RESTORE SECTION BACKDROP */

      restoreProperties(section, originalSectionStyles);

      parallaxBackdropActive = false;

      /* RESTORE PHYSICAL PANELS */

      panels.forEach((panel, index) => {
        restoreProperties(panel, originalPanelStyles[index]);
      });

      /* RESTORE LAYERED PARALLAX */

      restoreHomeParallax();

      /* RESTORE INTERACTION STATES */

      services.inert = originalServicesInert;

      methodology.inert = originalMethodologyInert;

      trustedClients.inert = originalTrustedClientsInert;

      /* RESTORE BACKGROUND VIDEO */

      stage.toggleAttribute("data-about-covered", originalCovered);
    };
  });

  return () => {
    media.revert();
  };
}
