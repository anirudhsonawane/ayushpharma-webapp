import {
  useLayoutEffect,
  useRef,
  type FocusEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
} from "react";

import gsap from "gsap";

import ContactCTA from "../ctc-form/ctc";

import { LandingMenu } from "./landing-menu";

import { useLandingHover, useLandingScroll } from "./landing-motion";

import "./landing-pg.css";
import "./navbar/navbar-hover.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   ASYMMETRIC EDITORIAL LANDING PAGE

   FULL-WORD NAVIGATION ROLL
========================================= */

/* =========================================
   NAVIGATION CONFIGURATION
========================================= */

const navigation = [
  {
    label: "about",
    href: "/about",
  },
  {
    label: "services",
    href: "/services",
  },
  {
    label: "our experts",
    href: "/experts",
  },
  {
    label: "contact us",
    href: "/contact",
  },
];

function handleRouteClick(
  event: ReactMouseEvent<HTMLAnchorElement>,
  href: string,
) {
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

  const eventName =
    href === "/about"
      ? "ayush:open-about"
      : href === "/services"
        ? "ayush:open-services"
        : href === "/experts"
          ? "ayush:open-experts"
          : href === "/contact"
            ? "ayush:open-contact"
            : null;

  if (!eventName) return;

  const request = new CustomEvent(eventName, {
    cancelable: true,
    detail: {
      trigger: event.currentTarget,
      inputMode: event.detail === 0 ? "keyboard" : "pointer",
    },
  });

  if (!window.dispatchEvent(request)) {
    event.preventDefault();
  }
}

/* =========================================
   NAVBAR HOVER MOTION CONFIGURATION
========================================= */

export const NAVBAR_HOVER_MOTION = {
  duration: 0.65,
  ease: "power3.inOut",
} as const;

/* =========================================
   KINETIC NAVIGATION LINK

   Entire word rolls upwards.

   Hover entry:
   Original word exits upwards.
   Duplicate word enters from below.

   Hover exit:
   Same upward direction.

   No timeline reversal.
   No letter staggering.
   No opacity animation.
========================================= */

interface KineticNavLinkProps {
  label: string;
  href: string;
}

function KineticNavLink({ label, href }: KineticNavLinkProps) {
  const trackRef = useRef<HTMLSpanElement>(null);

  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const runningRef = useRef(false);

  const pendingRef = useRef(false);

  const pointerInsideRef = useRef(false);

  const keyboardFocusRef = useRef(false);

  const activeRef = useRef(false);

  /* =======================================
     MOTION PREFERENCE
  ======================================= */

  function canAnimate() {
    return window.matchMedia(
      "(hover: hover) and " +
        "(pointer: fine) and " +
        "(prefers-reduced-motion: no-preference)",
    ).matches;
  }

  /* =======================================
     RESET ANIMATION STATE
  ======================================= */

  function resetAnimation() {
    tweenRef.current?.kill();

    tweenRef.current = null;

    runningRef.current = false;

    pendingRef.current = false;

    if (trackRef.current) {
      gsap.set(trackRef.current, {
        yPercent: 0,
      });
    }
  }

  /* =======================================
     PLAY FULL-WORD UPWARD ROLL

     The track contains two identical
     text rows.

     Moving it by -50% reveals the
     second row.

     Resetting afterwards is invisible
     because both rows are identical.
  ======================================= */

  function playRoll() {
    const track = trackRef.current;

    if (!track || !canAnimate()) {
      return;
    }

    /* =====================================
       RAPID POINTER INTERACTION

       Complete the current rotation
       before starting another.

       Queue at most one additional roll.
       Never restart from an incomplete
       animation frame.
    ===================================== */

    if (runningRef.current) {
      pendingRef.current = true;

      return;
    }

    runningRef.current = true;

    pendingRef.current = false;

    gsap.set(track, {
      yPercent: 0,

      force3D: true,
    });

    /* =====================================
       SINGLE UPWARD ROLL
    ===================================== */

    tweenRef.current = gsap.to(track, {
      yPercent: -50,

      duration: NAVBAR_HOVER_MOTION.duration,

      ease: NAVBAR_HOVER_MOTION.ease,

      force3D: true,

      onComplete: () => {
        /*
         * Both rows contain identical text.
         *
         * Resetting to the original row
         * produces no visible jump.
         */

        gsap.set(track, {
          yPercent: 0,
        });

        tweenRef.current = null;

        runningRef.current = false;

        /* Execute queued interaction. */

        if (pendingRef.current) {
          pendingRef.current = false;

          playRoll();
        }
      },
    });
  }

  /* =======================================
     SYNCHRONIZE INTERACTION STATE

     Pointer hover and keyboard focus
     share the same animation state.
  ======================================= */

  function updateInteraction() {
    const active = pointerInsideRef.current || keyboardFocusRef.current;

    if (active === activeRef.current) {
      return;
    }

    activeRef.current = active;

    playRoll();
  }

  /* =======================================
     POINTER ENTER

     Roll upwards when the cursor
     enters the navigation link.
  ======================================= */

  function handlePointerEnter(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === "touch") {
      return;
    }

    pointerInsideRef.current = true;

    updateInteraction();
  }

  /* =======================================
     POINTER LEAVE

     Roll upwards again.

     Unlike the previous animation,
     this does not reverse downwards.
  ======================================= */

  function handlePointerLeave() {
    pointerInsideRef.current = false;

    updateInteraction();
  }

  /* =======================================
     KEYBOARD FOCUS
  ======================================= */

  function handleFocus(event: FocusEvent<HTMLAnchorElement>) {
    keyboardFocusRef.current = event.currentTarget.matches(":focus-visible");

    updateInteraction();
  }

  /* =======================================
     KEYBOARD BLUR
  ======================================= */

  function handleBlur() {
    keyboardFocusRef.current = false;

    updateInteraction();
  }

  /* =======================================
     INITIALIZATION AND CLEANUP
  ======================================= */

  useLayoutEffect(() => {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    gsap.set(track, {
      yPercent: 0,
    });

    const media = window.matchMedia(
      "(hover: hover) and " +
        "(pointer: fine) and " +
        "(prefers-reduced-motion: no-preference)",
    );

    function handleMediaChange() {
      resetAnimation();
    }

    media.addEventListener("change", handleMediaChange);

    return () => {
      media.removeEventListener("change", handleMediaChange);

      resetAnimation();
    };
  }, []);

  /* =======================================
     NAVIGATION LINK MARKUP

     Keep landing-nav-link for the
     existing navbar scroll controller.

     New classes isolate the hover
     animation from the previous
     staggered-letter GSAP controller.
  ======================================= */

  return (
    <a
      href={href}
      className="landing-nav-link landing-nav-kinetic"
      aria-label={label}
      onClick={(event: ReactMouseEvent<HTMLAnchorElement>) =>
        handleRouteClick(event, href)
      }
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <span className="navbar-roll-viewport" aria-hidden="true">
        <span ref={trackRef} className="navbar-roll-track">
          {/* Original text */}

          <span className="navbar-roll-row">{label}</span>

          {/* Identical duplicate text */}

          <span className="navbar-roll-row">{label}</span>
        </span>
      </span>
    </a>
  );
}

/* =========================================
   KINETIC WORDMARK CONFIGURATION

   Existing homepage wordmark preserved.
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

     Preserve:
     Brand logo hover.
     Hamburger interaction.
     Expanded menu.
     Centre-collapse navigation.
     Landing scroll animations.
  ======================================= */

  useLandingHover(pageRef);

  useLandingScroll(pageRef);

  /* =======================================
     RESPONSIVE SURGENA WORDMARK FITTING
  ======================================= */

  useLayoutEffect(() => {
    const page = pageRef.current;

    const wordmark = wordmarkRef.current;

    if (!page || !wordmark) {
      return;
    }

    let disposed = false;

    /* =====================================
       FIT WORDMARK TO AVAILABLE WIDTH
    ===================================== */

    const fitWordmark = () => {
      if (disposed) {
        return;
      }

      const styles = window.getComputedStyle(wordmark);

      const inset = parseFloat(styles.left) || 0;

      const fontSize = parseFloat(styles.fontSize);

      const wordmarkWidth = wordmark.offsetWidth;

      const availableWidth = page.clientWidth - inset * 2;

      /* ===================================
         SAFETY CHECKS
      =================================== */

      if (
        wordmarkWidth <= 0 ||
        availableWidth <= 0 ||
        !Number.isFinite(fontSize) ||
        fontSize <= 0
      ) {
        return;
      }

      /* ===================================
         RESPONSIVE FONT SIZE
      =================================== */

      const fittedSize = (fontSize * availableWidth) / wordmarkWidth;

      const maximumSize = page.clientHeight * WORDMARK_MAX_HEIGHT_RATIO;

      const finalSize = Math.min(fittedSize, maximumSize);

      if (Math.abs(finalSize - fontSize) > 0.5) {
        wordmark.style.fontSize = `${finalSize}px`;
      }
    };

    /* Initial typography fitting. */

    fitWordmark();

    /* Wait for Surgena. */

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

    /* Responsive viewport observer. */

    const observer = new ResizeObserver(() => {
      fitWordmark();
    });

    observer.observe(page);

    observer.observe(wordmark);

    /* Cleanup. */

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

          {/* ===============================
              COMPANY NAME HOVER REVEAL
          =============================== */}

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

        {/* =================================
            DESKTOP NAVIGATION

            New full-word upward roll.

            Original labels, alignment
            and navigation destinations
            remain unchanged.
        ================================= */}

        <nav className="landing-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <KineticNavLink
              key={item.label}
              label={item.label}
              href={item.href}
            />
          ))}
        </nav>

        {/* =================================
            ORIGINAL HAMBURGER MENU
        ================================= */}

        <LandingMenu navigation={navigation} />
      </header>

      {/* ===================================
          ASYMMETRIC EDITORIAL HERO
      =================================== */}

      <div className="landing-content landing-editorial">
        <div className="landing-editorial-copy">
          {/* COMPANY HERITAGE */}

          <p className="landing-editorial-eyebrow">Since 2012,</p>

          {/* EDITORIAL HEADLINE */}

          <h1 className="landing-editorial-headline">
            <span className="landing-editorial-line">Built on experience.</span>

            <span className="landing-editorial-line">
              Defined by excellence.
            </span>
          </h1>

          {/* ORIGINAL CONTACT CTA */}

          <ContactCTA />
        </div>

        {/* =================================
            ORIGINAL SCROLL INDICATOR
        ================================= */}

        <a
          className="landing-editorial-scroll"
          href="#about"
          aria-label="Scroll for more"
        >
          <span className="scroll-cue-viewport" aria-hidden="true">
            <span className="scroll-cue-track">
              <span className="scroll-cue-row">(Scroll for more)</span>
              <span className="scroll-cue-row">(Scroll for more)</span>
            </span>
          </span>
        </a>

        {/* =================================
            ORIGINAL MONUMENTAL WORDMARK

            Surgena.
            Responsive width fitting.
            Existing kinetic typography.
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
