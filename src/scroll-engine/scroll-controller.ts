import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import {
  CONTACT_APERTURE,
  playContactAperture,
} from "../components/ctc-form/ctc-motion";

import {
  initializeFounderMotion,
  initializeFounderEntrance,
} from "../components/aboutUS/aboutFOUNDER/founder-motion";

import { initializeCompanyMotion } from "../components/companyOverview/company-motion";

import { initializeAboutContentMotion } from "../components/aboutUS/about-content-motion";

import { initializeServicesMotion } from "../components/services/services-motion";

import { initializeMethodologyMotion } from "../components/methodology/methodology-motion";

import {
  TRUSTED_CLIENTS_MOTION,
  initializeTrustedClientsReveal,
} from "../components/trustedClients/trustedClients-motion";

import { initializeFooterMotion } from "../components/footer/footer-motion";
import {
  initializeAboutServicesExchange,
  initializeFounderSplit,
  depthExchange,
  paperUnstack,
} from "./quiet-luxury-motion";
import { createReverseDepthExchange } from "./reverse-depth-motion";

import {
  ABOUT_SCROLL_SEGMENTS,
  CLIENTS_STOP,
  ABOUT_MOTION,
  CONTENT_EXCHANGE_MOTION,
  NAVIGATION_STOPS,
  QUIET_LUXURY_MOTION,
  REVERSE_DEPTH_MOTION,
  REVERSE_TIMING_EXCEPTIONS,
  REVERSE_RENDER_EXCEPTIONS,
} from "./scroll-config";
import type {
  AboutMotionElements,
  ScrollDirection,
  TouchGesture,
} from "./scroll-types";
import {
  clamp,
  smooth,
  phase,
  remap,
  saveProperties,
  restoreProperties,
} from "./scroll-utils";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* =========================================
   INITIALIZE MASTER SCROLL CONTROLLER
========================================= */

export function initializeScrollController({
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
  const footer = viewport.querySelector<HTMLElement>(".monumental-footer");
  const clientCard = trustedClients.querySelector<HTMLElement>(
    ".trusted-clients-card",
  );
  if (!footer || !clientCard) return () => {};
  const footerPanel: HTMLElement = footer;

  const heroCopy = home.querySelector<HTMLElement>(
    ".landing-editorial-copy",
  );

  const heroScroll = home.querySelector<HTMLElement>(
    ".landing-editorial-scroll",
  );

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
    let activeVisualSegment = -1;
    let visualDirection: ScrollDirection = 1;
    const reverseDepth = createReverseDepthExchange(section);
    let reverseSnapshotSegment = -1;

    let scrollTween: gsap.core.Tween | null = null;

    let directContactStart: number | null = null;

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

    let monumentalCurtain: HTMLDivElement | null = null;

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
      heroScroll,
      heading,
      aboutIntro,
    ].filter((element): element is HTMLElement => element !== null);

    const originalParallaxTextStyles = parallaxTextLayers.map((element) =>
      saveProperties(element, [
        "translate",
        "opacity",
        "scale",
        "transform-origin",
        "will-change",
      ]),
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

    // Allow native scrolling inside the footer only at the final stop.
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
    const footerMotion = initializeFooterMotion(
      footerPanel,
      section,
      clientCard,
    );

    const aboutServicesExchange = initializeAboutServicesExchange(
      stage,
      heading,
      exchangeConfig,
    );
    const founderSplit = initializeFounderSplit(founder);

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

      // Incoming canvas remains opaque; its content has its own reveal.
      company.style.opacity = "1";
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
      const progress = Math.max(0, Math.min(CLIENTS_STOP - 1, value));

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

      servicesMotion.render(servicesProgress);
      aboutServicesExchange.render(servicesProgress);

      /* SERVICES -> WHY CHOOSE US */

      const exchangeProgress = clamp(progress - 2);

      const companyProgress = remap(
        exchangeProgress,
        exchangeConfig.company.start,
        exchangeConfig.company.end,
      );

      companyMotion.render(companyProgress);

      /* WHY CHOOSE US -> FOUNDER */

      const founderProgress = clamp(progress - 3);
      const founderMask = founderEntrance.render(founderProgress);

      /* SHARED FOUNDER PORTRAIT */

      founderMotion.render(clamp(progress - 4));

      /* FOUNDER -> METHODOLOGY */

      const methodologyProgress = clamp(progress - 5);

      methodologyMotion.render(methodologyProgress);
      if (isMethodologyReveal) founder.removeAttribute("data-methodology-exit");

      /* METHODOLOGY -> TRUSTED CLIENTS */

      const clientsTravel = trustedClientsReveal.render(clientsProgress);

      const methodologyExitY = -clientsConfig.sectionHeight * clientsTravel;

      const clientsEntranceY = (1 - clientsTravel) * 100;

      setParallaxBackdrop(isServicesParallax || isContentExchange);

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
          const depth = depthExchange(servicesProgress);
          if (index === 0) {
            zIndex = 1;
            transform = depth.outgoing;
            willChange = "transform";
          }
          if (index === 1) {
            zIndex = 2;
            transform = depth.incoming;
            willChange = "transform";
          }
        } else if (isContentExchange) {
          const depth = depthExchange(exchangeProgress);
          if (index === 1) {
            zIndex = 2;
            transform = depth.outgoing;
            willChange = "transform";
          }
          if (index === 2) {
            zIndex = 3;
            transform = depth.incoming;
            willChange = "transform";
          }
        } else if (isFounderEntrance && index === 3) {
          mask = founderMask;
          willChange = "clip-path";
        } else if (isMethodologyReveal) {
          if (index === 3) {
            zIndex = 5;
            transform = paperUnstack(methodologyProgress);
            willChange = "transform";
          }
          if (index === 4) {
            zIndex = 4;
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

        if (index === 3) {
          panel.style.opacity = isFounderEntrance
            ? "1"
            : (originalPanelStyles[index].find(
                (item) => item.property === "opacity",
              )?.value ?? "");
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

        methodology.style.opacity = "1";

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
      monumentalCurtain?.remove();

      monumentalCurtain = null;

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

         MONUMENTAL HANDOFF
      =================================== */


    function renderHomeParallax(value: number) {
      const progress = clamp(value);

      /* ===================================
         TRANSITION CONFIGURATION
      =================================== */

      const motion = {
        editorial: {
          start: 0,
          end: 0.30,
          travel: 36,
        },

        wordmark: {
          start: 0.08,
          end: 0.64,

          desktopScale: 2.8,
          desktopTravel: 0.48,

          mobileScale: 1.55,
          mobileTravel: 0.28,
        },

        curtain: {
          start: 0.48,
          covered: 0.78,

          revealStart: 0.80,
          revealEnd: 1,
        },

        incoming: {
          start: 0.76,
          end: 1,

          headingTravel: 44,
          copyTravel: 32,
        },
      };

      const complete = progress >= 1;

      const active = progress > 0 && !complete;

      /* ===================================
         01 — STABLE ENDPOINTS

         0 = Original homepage
         1 = Original About Us
      =================================== */

      if (!active) {
        if (homeParallaxActive) {
          restoreHomeParallax();
        }

        homeLayers.forEach((layer, index) => {
          restoreProperties(
            layer,
            originalHomeStyles[index],
          );

          if (complete) {
            layer.style.visibility = "hidden";

            layer.style.opacity = "0";
          }
        });

        heroContent.inert =
          complete || originalHeroInert;

        track.style.setProperty(
          "--ayush-home-mask",
          "inset(0%)",
        );

        return;
      }

      /* ===================================
         02 — INITIALIZE MONUMENTAL CANVAS

         Reuse the existing pinned
         cascade viewport.

         No additional ScrollTrigger.
         No duplicate wordmark.
         No replacement homepage.
      =================================== */

      if (!homeParallaxActive) {
        stickyViewport.style.isolation =
          "isolate";

        home.style.isolation = "isolate";

        home.style.zIndex = "2";

        section.style.zIndex = "1";

        heroBackground.style.zIndex = "0";

        heroContent.style.zIndex = "1";

        const curtain =
          document.createElement("div");

        curtain.className =
          "monumental-handoff-curtain";

        curtain.setAttribute(
          "aria-hidden",
          "true",
        );

        Object.assign(curtain.style, {
          position: "absolute",
          inset: "0",
          width: "100%",
          height: "100%",
          zIndex: "3",

          backgroundColor: "#ffffff",

          pointerEvents: "none",

          opacity: "0",

          clipPath:
            "inset(100% 0 0 0)",

          transition: "none",

          willChange:
            "clip-path, opacity",
        });

        home.appendChild(curtain);

        monumentalCurtain = curtain;

        homeParallaxActive = true;
      }

      /* ===================================
         03 — MOBILE PERFORMANCE MODE

         Mobile uses less expansion,
         shorter movement and an opacity
         curtain instead of a large
         continuously animated clip mask.
      =================================== */

      const mobile =
        viewportWidth <= 768 ||
        (
          touchDevice &&
          window.matchMedia(
            "(pointer: coarse)",
          ).matches
        );

      const height = Math.max(
        1,
        stage.clientHeight,
      );

      const targetScale = mobile
        ? motion.wordmark.mobileScale
        : motion.wordmark.desktopScale;

      const targetTravel = mobile
        ? motion.wordmark.mobileTravel
        : motion.wordmark.desktopTravel;

      /* ===================================
         04 — PHASE PROGRESS

         Pure progress-driven rendering.

         Both directions use the same
         mathematical animation states.
      =================================== */

      const withdrawal = phase(
        progress,
        motion.editorial.start,
        motion.editorial.end,
      );

      const expansion = phase(
        progress,
        motion.wordmark.start,
        motion.wordmark.end,
      );

      const curtainCover = phase(
        progress,
        motion.curtain.start,
        motion.curtain.covered,
      );

      const curtainReveal = phase(
        progress,
        motion.curtain.revealStart,
        motion.curtain.revealEnd,
      );

      const outgoingOpacity =
        1 - phase(progress, 0.76, 0.80);

      const incomingProgress = phase(
        progress,
        motion.incoming.start,
        motion.incoming.end,
      );

      /* ===================================
         05 — ORIGINAL HOMEPAGE LAYERS

         Keep the hero stationary.
         The wordmark alone provides
         the main cinematic movement.
      =================================== */

      track.style.setProperty(
        "--ayush-home-mask",
        "inset(0%)",
      );

      homeLayers.forEach((layer) => {
        layer.style.visibility = "visible";

        layer.style.opacity = String(
          outgoingOpacity,
        );

        layer.style.clipPath = "none";

        layer.style.setProperty(
          "-webkit-clip-path",
          "none",
        );

        layer.style.setProperty(
          "translate",
          "none",
        );

        layer.style.setProperty(
          "scale",
          "none",
        );

        layer.style.willChange = "opacity";
      });

      /* Keep the actual navbar independent. */

      heroContent.inert = true;

      /* ===================================
         06 — EDITORIAL WITHDRAWAL

         Since 2012,
         Built on experience.
         Defined by excellence.
         Let's Connect.
      =================================== */

      if (heroCopy) {
        heroCopy.style.opacity = String(
          1 - withdrawal,
        );

        heroCopy.style.setProperty(
          "translate",
          "0 " +
            (
              -motion.editorial.travel *
              withdrawal *
              (mobile ? 0.6 : 1)
            ) +
            "px",
        );

        heroCopy.style.willChange =
          "translate, opacity";
      }

      /* Withdraw the scroll indicator. */

      if (heroScroll) {
        heroScroll.style.opacity = String(
          1 - withdrawal,
        );

        heroScroll.style.setProperty(
          "translate",
          "0 " + (-18 * withdrawal) + "px",
        );

        heroScroll.style.willChange =
          "translate, opacity";
      }

      /* ===================================
         07 — MONUMENTAL WORDMARK EXPANSION

         Animate the original Surgena
         wordmark without modifying its
         responsive font-size calculations.

         Individual CSS transforms avoid
         overwriting the GSAP preloader's
         original transform property.
      =================================== */

      if (heroWordmark) {
        const scale =
          1 + (targetScale - 1) * expansion;

        const verticalTravel =
          -height * targetTravel * expansion;

        heroWordmark.style.setProperty(
          "transform-origin",
          "center center",
        );

        heroWordmark.style.setProperty(
          "translate",
          "0 " + verticalTravel + "px",
        );

        heroWordmark.style.setProperty(
          "scale",
          String(scale),
        );

        heroWordmark.style.willChange =
          "translate, scale";
      }

      /* ===================================
         08 — CHROMATIC EXCHANGE

         Desktop:
         White architectural curtain.

         Mobile:
         Lightweight white opacity wash.
      =================================== */

      if (monumentalCurtain) {
        if (mobile) {
          monumentalCurtain.style.clipPath =
            "none";

          monumentalCurtain.style.opacity =
            String(
              curtainCover *
              (1 - curtainReveal),
            );

          monumentalCurtain.style.willChange =
            "opacity";
        } else {
          monumentalCurtain.style.clipPath =
            "inset(" +
            ((1 - curtainCover) * 100) +
            "% 0 0 0)";

          monumentalCurtain.style.opacity =
            String(1 - curtainReveal);

          monumentalCurtain.style.willChange =
            "clip-path, opacity";
        }
      }

      /* ===================================
         09 — ABOUT US SETTLEMENT

         Preserve the actual About Us
         background, video, typography
         and existing reveal animations.
      =================================== */

      const headingTravel =
        motion.incoming.headingTravel *
        (mobile ? 0.55 : 1);

      const copyTravel =
        motion.incoming.copyTravel *
        (mobile ? 0.55 : 1);

      heading.style.setProperty(
        "translate",
        "0 " +
          (
            headingTravel *
            (1 - incomingProgress)
          ) +
          "px",
      );

      if (aboutIntro) {
        aboutIntro.style.setProperty(
          "translate",
          "0 " +
            (
              copyTravel *
              (1 - incomingProgress)
            ) +
            "px",
        );

        aboutIntro.style.opacity =
          String(incomingProgress);
      }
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

         Nine logical scroll transitions share the same track.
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
         Shared footer segment.
      =================================== */

    /* Render the approved forward choreography at any logical position.
       Reverse transitions reuse these stable endpoint states. */
    function renderScene(logical: number) {
      const firstSegment = clamp(logical);
      homeTimeline.progress(
        remap(firstSegment, 0.54, 1),
        true,
      );
      renderVerticalReveal(Math.max(0, logical - 1));
      renderHomeParallax(firstSegment);
      footerMotion.render(clamp(logical - CLIENTS_STOP));
    }

    function clearReverseVisual() {
      reverseDepth.clear();
      reverseSnapshotSegment = -1;
    }

    function renderReverseDepth(segment: number, p: number) {
      // Undo only the previous frame's temporary geometry before rendering.
      reverseDepth.restoreFrame();
      const depth = depthExchange(p);

      // The founder cover and profile share one DOM scene. Capture only
      // the outgoing profile; the real portrait and client carousel stay mounted.
      if (segment === 5 && reverseSnapshotSegment !== segment) {
        reverseDepth.removeSnapshot();
        renderScene(segment + 1);
        reverseDepth.capture(founder);
        reverseSnapshotSegment = segment;
      }

      // Keep the destination's internal animation at its completed state.
      renderScene(segment);
      if (segment >= 4 && segment <= 7) {
        reverseDepth.set(
          section,
          "background-color",
          segment === 5 ? "#071a3d" : "#ffffff",
        );
        reverseDepth.set(section, "background-image", "none");
      }
      switch (segment) {
        case 0: {
          // About Us 01 slides down; the homepage settles underneath.
          homeTimeline.progress(1, true);
          reverseDepth.set(
            stickyViewport,
            "background-color",
            getComputedStyle(heroBackground).backgroundColor,
          );
          reverseDepth.set(home, "z-index", "auto");
          reverseDepth.set(section, "z-index", "2");
          reverseDepth.set(section, "translate", "none");
          homeLayers.forEach((layer) => {
            reverseDepth.set(layer, "translate", `0 ${-8 * p}%`);
            reverseDepth.set(layer, "scale", String(1 - 0.045 * p));
          });
          reverseDepth.panel(section, depth.incoming, 2);
          break;
        }
        case 4:
          // Why Us remains fully composed; founder exits as a full canvas.
          founderEntrance.render(1);
          founderMotion.render(0);
          reverseDepth.panel(company, depth.outgoing, 3);
          reverseDepth.panel(founder, depth.incoming, 4);
          break;
        case 5:
          // Founder cover and profile share one physical portrait. The
          // temporary outgoing profile is decorative and inaccessible.
          reverseDepth.panel(founder, depth.outgoing, 4);
          reverseDepth.moveSnapshot(depth.incoming, 5);
          break;
        case 6:
          methodologyMotion.render(1);
          reverseDepth.panel(founder, depth.outgoing, 4);
          reverseDepth.panel(methodology, depth.incoming, 5);
          break;
        case 7: {
          // The clients strip occupies only 45% of the viewport. A full-page
          // clone would repeat Methodology. Exchange these live layers at
          // their real seam, with a restrained depth shift inside Methodology.
          const height = clientsConfig.sectionHeight;
          trustedClientsReveal.render(p);
          reverseDepth.panel(
            methodology,
            `translate3d(0, ${-height * p}%, 0)`,
            5,
          );
          reverseDepth.panel(
            trustedClients,
            `translate3d(0, ${(1 - p) * 100}%, 0)`,
            6,
          );
          const content = methodology.querySelector<HTMLElement>(
            ".methodology-content",
          );
          if (content) {
            reverseDepth.set(
              content,
              "scale",
              String(1 - 0.045 * Math.sin(Math.PI * p)),
            );
            reverseDepth.set(content, "transform-origin", "center center");
          }
          break;
        }
        case 8:
          // Complete the existing footer renderer before exchanging the
          // two full-size canvases; no independent footer ScrollTrigger.
          footerMotion.render(1);
          reverseDepth.panel(section, depth.outgoing, 1);
          reverseDepth.panel(footerPanel, depth.incoming, 1);
          reverseDepth.set(stickyViewport, "background-color", "#ffffff");
          reverseDepth.set(footerPanel, "overflow", "hidden");
          reverseDepth.disable(footerPanel);
          break;
      }
    }

    function syncFromScroll(force = false, trigger = master) {
      if (!isControllerAvailable() || !trigger) {
        return;
      }

      const bounds = getScrollBounds(trigger);

      if (!bounds) return;

      // Only the hero CTA bypasses intermediate scenes. The existing footer
      // renderer remains the source of truth for the actual reveal.
      if (directContactStart !== null) {
        const distance = Math.max(1, bounds.end - directContactStart);
        footerMotion.render(
          clamp((window.scrollY - directContactStart) / distance),
        );
        return;
      }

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

      // Lock the visual direction per segment, not per wheel event.
      // A queued reversal or resize cannot swap effects mid-transition.
      const segment = Math.floor(logical);
      const fraction = logical - segment;
      const interior = fraction > 0 && segment < segmentCount;

      if (!interior) {
        clearReverseVisual();
        activeVisualSegment = -1;
        renderScene(logical);
      } else {
        if (activeVisualSegment !== segment) {
          clearReverseVisual();
          activeVisualSegment = segment;
          visualDirection =
            lastLogicalPosition >= 0 && logical < lastLogicalPosition ? -1 : 1;
        }
        // About Us 02 -> About Us 01 is deliberately unchanged.
        // Segments 2 and 3 already use the requested Depth Exchange.
        const customReverse =
          visualDirection === -1 &&
          !REVERSE_RENDER_EXCEPTIONS.includes(segment);
        if (customReverse) {
          renderReverseDepth(segment, fraction);
        } else {
          clearReverseVisual();
          renderScene(logical);
        }
      }

      /* ===============================
           NEW — FOOTER TOUCH HANDOFF

           At the final footer stop, permit
           native scrolling of tall content.

           When scrolling back into the
           cascade, restore controlled
           GSAP touch behaviour.
        =============================== */

      const reachedFinalStop = logical >= segmentCount - 0.00001;

      enableTouchInput(reachedFinalStop);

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

      const motion = QUIET_LUXURY_MOTION[next.segment];
      if (!motion) return;
      const timing =
        direction === -1 && !REVERSE_TIMING_EXCEPTIONS.includes(next.segment)
          ? REVERSE_DEPTH_MOTION
          : motion;
      const duration = timing.duration;

      const tween = gsap.to(window, {
        scrollTo: {
          y: destination,

          autoKill: false,
        },

        duration,

        ease: timing.ease,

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

         Allow nested scrollable panels to consume
         input while they can still scroll.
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

           Permit native scrolling only when
           no cascade transition is available.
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
         footer’s internal scroll area.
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

      const isContactCTA =
        hash === "#contact" && link.classList.contains("ctc-aperture");
      if (isContactCTA && link.hasAttribute("data-ctc-active")) return;

      stopTransition();

      resetWheelGesture();

      touchGesture = null;

      if (isContactCTA) {
        clearReverseVisual();
        activeVisualSegment = -1;
        renderScene(0);
        lastLogicalPosition = 0;
        directContactStart = window.scrollY;
        track.setAttribute("data-ctc-direct", "");
        const resetCTA = playContactAperture(link);
        const clearDirectContact = () => {
          directContactStart = null;
          resetCTA();
        };
        destinationIndex = logicalStop;

        const tween = gsap.to(window, {
          delay: CONTACT_APERTURE.compression,
          duration: CONTACT_APERTURE.scroll,
          ease: CONTACT_APERTURE.ease,
          scrollTo: { y: destination, autoKill: false },
          overwrite: "auto",
          onUpdate: () => {
            ScrollTrigger.update();
            syncFromScroll();
          },
          onComplete: () => {
            clearDirectContact();
            if (scrollTween !== tween) {
              track.removeAttribute("data-ctc-direct");
              return;
            }
            scrollTween = null;
            const finalStop = getStops()?.[logicalStop] ?? destination;
            destinationIndex = null;
            resetWheelGesture();
            window.scrollTo(0, finalStop);
            ScrollTrigger.update();
            syncFromScroll(true);
            track.removeAttribute("data-ctc-direct");
            const heading =
              footerPanel.querySelector<HTMLElement>("#footer-heading");
            if (heading) {
              heading.setAttribute("tabindex", "-1");
              heading.focus({ preventScroll: true });
            }
            scheduleNativeSettle();
          },
          onInterrupt: () => {
            clearDirectContact();
            track.removeAttribute("data-ctc-direct");
            if (scrollTween !== tween) return;
            scrollTween = null;
            destinationIndex = null;
            resetWheelGesture();
            syncFromScroll(true);
            scheduleNativeSettle();
          },
        });
        scrollTween = tween;
        return;
      }

      const currentPosition = window.scrollY;

      const insideFirstSegment =
        currentPosition >=
          stops[0] - config.tolerance &&
        currentPosition <=
          stops[1] + config.tolerance;

      if (insideFirstSegment) {
        if (
          logicalStop === 1 &&
          currentPosition <
            stops[1] - config.tolerance
        ) {
          transitionTo(1);

          return;
        }

        if (
          logicalStop === 0 &&
          currentPosition >
            stops[0] + config.tolerance
        ) {
          transitionTo(-1);

          return;
        }
      }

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
      reverseDepth.destroy();
      footerMotion.destroy();
      aboutServicesExchange.destroy();
      founderSplit.destroy();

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
