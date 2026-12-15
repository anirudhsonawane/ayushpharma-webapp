import { initializeLandingMotion } from "./components/landing-pg/landing-motion";

/* ========================================
   AYUSH PHARMA & ENGINEERING

   KINETIC TYPOGRAPHY PRELOADER

   FIRST VISIT FIX

   - Cold cache compatibility
   - Slow network compatibility
   - Safari compatibility improvements
   - Background tab compatibility
   - Existing GSAP animations preserved
======================================== */

const PRELOADER_CONFIG = {
  assetTimeout: 4500,

  animationFallback: 10000,

  minimumPaintFrames: 2,
};

let initializationStarted = false;

/* ========================================
   WAIT FOR FONT ASSETS

   Font loading failure must not prevent
   the entire preloader from playing.
======================================== */

async function prepareAssets() {
  if (!document.fonts) {
    return false;
  }

  let timeout;

  try {
    return await Promise.race([
      document.fonts
        .load('400 32px "Surgena"')
        .then((fonts) => fonts.length > 0)
        .catch(() => false),

      new Promise((resolve) => {
        timeout = window.setTimeout(
          () => resolve(false),
          PRELOADER_CONFIG.assetTimeout,
        );
      }),
    ]);
  } finally {
    window.clearTimeout(timeout);
  }
}

/* ========================================
   PRELOADER CONTROLLER
======================================== */

export async function initializePreloader() {
  const html = document.documentElement;

  const website = document.getElementById("website");

  const loader = document.getElementById("preloader");

  const page = document.querySelector(".landing-page");

  /* ======================================
     PREVENT DUPLICATE INITIALIZATION
  ====================================== */

  if (initializationStarted || !html.classList.contains("is-loading")) {
    return;
  }

  initializationStarted = true;

  let motion = null;

  let completed = false;

  let assetsReady = false;

  let starting = false;

  let playing = false;

  let animationFallback;

  let paintFrame = 0;

  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ======================================
     COMPLETE INTRO

     Restore the normal website.

     Dispatch intro:complete only once
     so the existing master GSAP scroll
     controller initializes correctly.
  ====================================== */

  function finish(announce = true) {
    if (completed) {
      return;
    }

    completed = true;

    window.clearTimeout(window.__loaderFallback);

    window.clearTimeout(animationFallback);

    window.cancelAnimationFrame(paintFrame);

    /* REMOVE TEMPORARY LISTENERS */

    window.removeEventListener("keydown", onKeydown);

    window.removeEventListener("intro:complete", onFallback);

    document.removeEventListener("visibilitychange", onVisibility);

    preference.removeEventListener("change", onPreference);

    /* CLEAN UP GSAP */

    try {
      motion?.dispose();
    } catch (error) {
      console.warn("Preloader cleanup:", error);
    }

    /* RESTORE NORMAL WEBSITE */

    html.classList.remove("is-loading", "is-kinetic-ready");

    if (loader) {
      loader.hidden = true;
    }

    if (website) {
      website.inert = false;
    }

    /* START EXISTING SCROLL ANIMATIONS */

    if (announce) {
      window.dispatchEvent(new CustomEvent("intro:complete"));
    }
  }

  /* ======================================
     SAFETY HANDLERS
  ====================================== */

  function onKeydown(event) {
    if (event.key === "Escape") {
      finish();
    }
  }

  function onFallback() {
    finish(false);
  }

  function onPreference() {
    if (preference.matches) {
      finish();
    }
  }

  /* ======================================
     BACKGROUND TAB COMPATIBILITY

     Do not skip the preloader simply
     because the website opens in a
     background browser tab.

     Start when the tab becomes visible.
  ====================================== */

  function onVisibility() {
    if (!document.hidden && assetsReady && !playing && !completed) {
      startIntro();
    }
  }

  /* ======================================
     START KINETIC INTRO
  ====================================== */

  function startIntro() {
    if (completed || starting || playing || !assetsReady || document.hidden) {
      return;
    }

    if (preference.matches) {
      finish();

      return;
    }

    starting = true;

    let frames = 0;

    /* ====================================
       FIRST PAINT SYNCHRONIZATION

       Allow the browser to calculate
       the actual landing page geometry
       before initializing GSAP.

       Prevent premature first-visit
       animation initialization.
    ==================================== */

    function prepareFrame() {
      if (completed) {
        return;
      }

      if (document.hidden) {
        starting = false;

        return;
      }

      if (preference.matches) {
        finish();

        return;
      }

      frames++;

      if (frames < PRELOADER_CONFIG.minimumPaintFrames) {
        paintFrame = window.requestAnimationFrame(prepareFrame);

        return;
      }

      /* ==================================
         INITIALIZE EXISTING GSAP INTRO
      ================================== */

      try {
        motion = initializeLandingMotion(
          page,

          () => finish(),
        );

        playing = true;

        starting = false;

        /* ==================================
           REVEAL THE REAL HOMEPAGE

           GSAP has already prepared
           the initial typography states.

           No unanimated landing-page flash.
        ================================== */

        html.classList.add("is-kinetic-ready");

        /* EMERGENCY ANIMATION FALLBACK */

        animationFallback = window.setTimeout(
          () => finish(),

          PRELOADER_CONFIG.animationFallback,
        );

        /* PLAY EXISTING ANIMATION */

        motion.play();
      } catch (error) {
        console.error("Kinetic preloader initialization failed:", error);

        finish();
      }
    }

    paintFrame = window.requestAnimationFrame(prepareFrame);
  }

  /* ======================================
     REGISTER EVENT LISTENERS
  ====================================== */

  window.addEventListener("keydown", onKeydown);

  window.addEventListener("intro:complete", onFallback);

  document.addEventListener("visibilitychange", onVisibility);

  preference.addEventListener("change", onPreference);

  /* ======================================
     VALID SKIP CONDITIONS

     Preserve accessibility and
     navigation to specific sections.
  ====================================== */

  if (
    !page ||
    !website ||
    !loader ||
    preference.matches ||
    (location.hash && location.hash !== "#home") ||
    window.scrollY > 1
  ) {
    finish();

    return;
  }

  /* ======================================
     TAKE OWNERSHIP OF THE PRELOADER

     The application has initialized.

     The original HTML emergency timer
     must no longer interrupt the intro.
  ====================================== */

  window.clearTimeout(window.__loaderFallback);

  /* ======================================
     PREPARE FONT ASSETS
  ====================================== */

  const fontLoaded = await prepareAssets();

  if (completed) {
    return;
  }

  if (!fontLoaded) {
    console.warn(
      "Surgena font loading exceeded the timeout. Continuing kinetic intro.",
    );
  }

  /* ======================================
     IMPORTANT FIRST VISIT FIX

     Do not skip the preloader if
     font loading times out.
  ====================================== */

  assetsReady = true;

  if (preference.matches) {
    finish();

    return;
  }

  /* ======================================
     START WHEN THE TAB IS VISIBLE
  ====================================== */

  startIntro();
}
