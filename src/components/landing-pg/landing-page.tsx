import { useLayoutEffect, useRef } from "react";

import ContactCTA from "../ctc-form/ctc";

import { LandingMenu } from "./landing-menu";
import { useLandingHover } from "./landing-hover";
import { useLandingScroll } from "./landing-scroll";

import "./landing-pg.css";
import "./landing-scroll.css";
import "./landing-hero.css";
import "../ctc-form/ctc-button.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   ASYMMETRIC EDITORIAL LANDING PAGE
========================================= */

/* =========================================
   ORIGINAL NAVIGATION
========================================= */

const navigation = [
  {
    label: "about",
    href: "#about",
  },
  {
    label: "services",
    href: "#services",
  },
  {
    label: "our experts",
    href: "#experts",
  },
  {
    label: "contact us",
    href: "#contact",
  },
];

/* =========================================
   KINETIC WORDMARK CONFIGURATION

   PRESERVE ORIGINAL WORDMARK
========================================= */

const WORDMARK = "ayush pharma";

const WORDMARK_FONT = '400 32px "Surgena"';

const WORDMARK_MAX_HEIGHT_RATIO = 0.28;

/* =========================================
   MASTER LANDING COMPONENT
========================================= */

export function LandingPage() {
  const pageRef = useRef<HTMLElement>(null);

  const wordmarkRef = useRef<HTMLDivElement>(null);

  /* =======================================
     EXISTING GSAP ANIMATIONS
  ======================================= */

  useLandingHover(pageRef);

  useLandingScroll(pageRef);

  /* =======================================
     RESPONSIVE SURGENA WORDMARK FITTING

     Original implementation preserved.
  ======================================= */

  useLayoutEffect(() => {
    const page = pageRef.current;

    const wordmark = wordmarkRef.current;

    if (!page || !wordmark) {
      return;
    }

    let disposed = false;

    /* FIT WORDMARK TO AVAILABLE WIDTH */

    const fitWordmark = () => {
      if (disposed) {
        return;
      }

      const styles = window.getComputedStyle(wordmark);

      const inset = parseFloat(styles.left) || 0;

      const fontSize = parseFloat(styles.fontSize);

      const wordmarkWidth = wordmark.offsetWidth;

      const availableWidth = page.clientWidth - inset * 2;

      /* SAFETY CHECKS */

      if (
        wordmarkWidth <= 0 ||
        availableWidth <= 0 ||
        !Number.isFinite(fontSize) ||
        fontSize <= 0
      ) {
        return;
      }

      /* RESPONSIVE FONT SIZE */

      const fittedSize = (fontSize * availableWidth) / wordmarkWidth;

      const maximumSize = page.clientHeight * WORDMARK_MAX_HEIGHT_RATIO;

      const finalSize = Math.min(fittedSize, maximumSize);

      if (Math.abs(finalSize - fontSize) > 0.5) {
        wordmark.style.fontSize = `${finalSize}px`;
      }
    };

    /* INITIAL TYPOGRAPHY FIT */

    fitWordmark();

    /* WAIT FOR SURGENA */

    if ("fonts" in document) {
      document.fonts
        .load(WORDMARK_FONT)
        .then(() => {
          fitWordmark();
        })
        .catch(() => {
          /* Retain fallback layout. */
        });
    }

    /* RESPONSIVE VIEWPORT OBSERVER */

    const observer = new ResizeObserver(() => {
      fitWordmark();
    });

    observer.observe(page);

    observer.observe(wordmark);

    /* CLEANUP */

    return () => {
      disposed = true;

      observer.disconnect();
    };
  }, []);

  return (
    <section
      ref={pageRef}
      className="landing-page"
      id="home"
      aria-label="Ayush Pharma and Engineering"
    >
      {/* ===================================
          ORIGINAL GRADIENT BACKGROUND
      =================================== */}

      <div className="landing-background" aria-hidden="true" />

      {/* ===================================
          ORIGINAL NAVBAR
      =================================== */}

      <header className="landing-navbar">
        {/* AP LOGO */}

        <a
          href="#home"
          className="landing-brand"
          aria-label="Ayush Pharma and Engineering home"
        >
          <img
            src="/assets/brand/ap-white.png"
            alt=""
            className="landing-brand-logo"
            draggable={false}
          />

          {/* COMPANY NAME HOVER REVEAL */}

          <span className="landing-brand-reveal" aria-hidden="true">
            <span className="landing-brand-divider" />

            <span className="landing-brand-text">
              <span className="landing-brand-name-mask">
                <span className="landing-brand-name">Ayush</span>
              </span>

              <span className="landing-brand-subtitle-mask">
                <span className="landing-brand-subtitle">
                  Pharma &amp; Engineering
                </span>
              </span>
            </span>
          </span>
        </a>

        {/* DESKTOP NAVIGATION */}

        <nav className="landing-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="landing-nav-link"
              aria-label={item.label}
            >
              <span className="nav-roll-text" aria-hidden="true">
                {Array.from(item.label).map((letter, index) => (
                  <span key={index} className="nav-roll-mask">
                    <span
                      className="nav-roll-letter"
                      data-letter={letter === " " ? "\u00A0" : letter}
                      style={{
                        transitionDelay: `calc(${index} * var(--nav-roll-stagger))`,
                      }}
                    >
                      {letter === " " ? "\u00A0" : letter}
                    </span>
                  </span>
                ))}
              </span>
            </a>
          ))}
        </nav>

        {/* ORIGINAL HAMBURGER MENU */}

        <LandingMenu navigation={navigation} />
      </header>

      {/* ===================================
          ASYMMETRIC EDITORIAL HERO
      =================================== */}

      <div className="landing-content landing-editorial">
        {/* =================================
            UPPER-RIGHT EDITORIAL COMPOSITION

            Preserve original animation
            selectors for the GSAP controller.
        ================================= */}

        <div className="landing-editorial-copy">
          {/* COMPANY HERITAGE */}

          <p className="landing-editorial-eyebrow">Since 2012,</p>

          {/* OPTION 10 — BUILT ON TRUST */}

          <h1 className="landing-editorial-headline">
            <span className="landing-editorial-line">Built on experience.</span>

            <span className="landing-editorial-line">
              Defined by excellence.
            </span>
          </h1>

          {/* =================================
              ORIGINAL CONTACT CTA

              Preserve existing colours,
              capsule fill animation,
              circular icon and route logic.
          ================================= */}

          <ContactCTA />
        </div>

        {/* =================================
            ORIGINAL SCROLL INDICATOR
        ================================= */}

        <a className="landing-editorial-scroll" href="#about">
          (Scroll for more)
        </a>

        {/* =================================
            ORIGINAL MONUMENTAL WORDMARK

            SURGENA FONT
            KINETIC TYPOGRAPHY
            RESPONSIVE WIDTH FITTING
        ================================= */}

        <div
          ref={wordmarkRef}
          className="landing-kinetic-wordmark"
          role="img"
          aria-label={WORDMARK}
        >
          {Array.from(WORDMARK).map((letter, index) => (
            <span
              className="landing-kinetic-mask"
              key={index}
              aria-hidden="true"
            >
              <span className="landing-kinetic-letter">
                {letter === " " ? "\u00A0" : letter}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LandingPage;
