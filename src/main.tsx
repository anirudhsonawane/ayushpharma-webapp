import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";

import Home from "./app/page";
import { initializePreloader } from "./preloader.js";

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
   MOUNT WEBSITE
======================================== */

flushSync(() => {
  reactRoot.render(<Home />);
});

/* ========================================
   INITIALIZATION WITHOUT INTRO
======================================== */

function revealWebsiteWithoutIntro() {
  const html = document.documentElement;
  const loader = document.getElementById("preloader");
  const website = document.getElementById("website");

  window.clearTimeout(window.__loaderFallback);

  html.classList.remove("is-loading", "is-kinetic-ready");

  if (loader) {
    loader.hidden = true;
  }

  if (website) {
    website.inert = false;
  }

  window.dispatchEvent(new CustomEvent("intro:complete"));
}

/* ========================================
   ROUTE-AWARE PRELOADER
======================================== */

if (isContactEntry) {
  revealWebsiteWithoutIntro();
} else {
  initializePreloader().catch((error) => {
    console.error("Kinetic intro initialization failed:", error);

    if (!document.documentElement.classList.contains("is-loading")) {
      return;
    }

    revealWebsiteWithoutIntro();
  });
}
