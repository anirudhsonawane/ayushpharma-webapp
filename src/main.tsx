import { createRoot } from "react-dom/client";

import { flushSync } from "react-dom";

/**
 * Initialise the shared scroll runtime before
 * importing and mounting the website.
 */
import "./scroll-engine/scroll-runtime";

import Home from "./app/page";

import { initializePreloader } from "./preloader.js";

/* ========================================
   AYUSH PHARMA & ENGINEERING

   ROUTE-AWARE APPLICATION ENTRY
======================================== */

/* ========================================
   ROUTE DETECTION
======================================== */

const pathname = window.location.pathname.replace(/\/+$/, "");

const isContactEntry = pathname === "/contact";

/* ========================================
   REACT INITIALIZATION
======================================== */

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("React root element not found.");
}

const reactRoot = createRoot(rootElement);

/* ========================================
   MOUNT THE ACTUAL WEBSITE

   Keep the homepage mounted even when
   the contact page is directly opened.

   This preserves GSAP references and
   enables the reverse page transition.
======================================== */

flushSync(() => {
  reactRoot.render(<Home />);
});

/* ========================================
   COMPLETE INITIALIZATION WITHOUT INTRO

   Used for direct contact page visits
   and emergency preloader recovery.
======================================== */

function revealWebsiteWithoutIntro() {
  const html = document.documentElement;

  const loader = document.getElementById("preloader");

  const website = document.getElementById("website");

  /* Cancel original emergency fallback. */

  window.clearTimeout(window.__loaderFallback);

  /* Remove homepage loading protection. */

  html.classList.remove("is-loading", "is-kinetic-ready");

  /* Hide preloader background. */

  if (loader) {
    loader.hidden = true;
  }

  /* Restore normal website interaction. */

  if (website) {
    website.inert = false;
  }

  /* ======================================
     INITIALIZE EXISTING SCROLL EXPERIENCE

     The shared scroll runtime is already
     active before the section controllers.
  ====================================== */

  window.dispatchEvent(new CustomEvent("intro:complete"));
}

/* ========================================
   ROUTE-AWARE PRELOADER
======================================== */

if (isContactEntry) {
  /* ======================================
     DIRECT CONTACT PAGE

     Skip the kinetic homepage intro.
  ====================================== */

  revealWebsiteWithoutIntro();
} else {
  /* ======================================
     NORMAL HOMEPAGE

     Preserve the existing kinetic
     typography preloader in full.
  ====================================== */

  initializePreloader().catch((error) => {
    console.error("Kinetic intro initialization failed:", error);

    /* Prevent duplicate completion events. */

    if (!document.documentElement.classList.contains("is-loading")) {
      return;
    }

    /* Emergency homepage reveal. */

    revealWebsiteWithoutIntro();
  });
}
