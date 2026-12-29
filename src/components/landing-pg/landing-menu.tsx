import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import "./landing-menu.css";

type NavigationItem = {
  label: string;
  href: string;
};

type LandingMenuProps = {
  navigation: NavigationItem[];
};

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeElasticOut(t: number) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c4 = (2 * Math.PI) / 0.55;
  return Math.pow(2, -9 * t) * Math.sin((t - 0.14) * c4) + 1;
}

function buildTopWavePath(progress: number) {
  const clamped = Math.max(0, Math.min(1, progress));
  const bend = Math.sin(clamped * Math.PI) * 38;
  const edgeY = clamped * 100;
  const ctrlY = Math.min(138, edgeY + bend);
  return `M0 0 L100 0 L100 ${edgeY.toFixed(2)} Q50 ${ctrlY.toFixed(2)} 0 ${edgeY.toFixed(2)} Z`;
}

function formatShortLabel(item: NavigationItem) {
  const lower = item.label.trim().toLowerCase();
  if (lower === "contact us") return "contact";
  if (lower === "our experts") return "experts";
  return lower;
}

export function LandingMenu({ navigation }: LandingMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const waveBackRef = useRef<SVGPathElement>(null);
  const waveFrontRef = useRef<SVGPathElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const isOpenRef = useRef(false);
  const animatingRef = useRef(false);
  const rafRef = useRef(0);
  const charRafsRef = useRef<number[]>([]);
  const closeTimerRef = useRef<number | null>(null);

  const items = useMemo<NavigationItem[]>(() => {
    const hasHome = navigation.some(
      (n) => n.href === "/" || n.href === "#home" || n.label.toLowerCase() === "home",
    );
    return hasHome ? navigation : [{ label: "home", href: "#home" }, ...navigation];
  }, [navigation]);

  const cancelCharAnimations = () => {
    charRafsRef.current.forEach((id) => cancelAnimationFrame(id));
    charRafsRef.current = [];
  };

  const resetCharsHidden = () => {
    const list = listRef.current;
    if (!list) return;
    list.querySelectorAll<HTMLElement>(".ape-svg-char").forEach((ch) => {
      ch.style.transition = "";
      ch.style.transform = "translateY(118%) rotate(5deg)";
    });
  };

  const animateCharsIn = () => {
    const list = listRef.current;
    if (!list) return;
    cancelCharAnimations();

    const rows = Array.from(list.querySelectorAll<HTMLElement>(".ape-svg-menu-link"));
    rows.forEach((row, rowIdx) => {
      const chars = Array.from(row.querySelectorAll<HTMLElement>(".ape-svg-char"));
      const start = performance.now() + rowIdx * 55;
      const duration = 780;

      chars.forEach((ch, ci) => {
        ch.style.transition = "color 0.2s ease";
        const delay = ci * 18;
        const tick = (now: number) => {
          if (!isOpenRef.current) return;
          const raw = (now - (start + delay)) / duration;
          if (raw < 0) {
            charRafsRef.current.push(requestAnimationFrame(tick));
            return;
          }
          const t = Math.min(1, raw);
          const e = easeElasticOut(t);
          const y = (1 - e) * 118;
          const rot = (1 - Math.min(1, raw * 1.4)) * 5;
          ch.style.transform = `translateY(${y.toFixed(2)}%) rotate(${rot.toFixed(2)}deg)`;
          if (t < 1) {
            charRafsRef.current.push(requestAnimationFrame(tick));
          } else {
            // Clear inline transform & transition so CSS resting state
            // (is-content-in -> 0, 0deg) and :hover lift take over cleanly.
            ch.style.transform = "";
            ch.style.transition = "";
          }
        };
        charRafsRef.current.push(requestAnimationFrame(tick));
      });
    });
  };

  const openMenu = () => {
    if (isOpenRef.current || animatingRef.current) return;
    const root = rootRef.current;
    const back = waveBackRef.current;
    const front = waveFrontRef.current;
    if (!root || !back || !front) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    isOpenRef.current = true;
    setMenuOpen(true);
    document.body.style.overflow = "hidden";

    root.classList.add("is-mounted", "is-open");

    if (reduced) {
      back.setAttribute("d", buildTopWavePath(1));
      front.setAttribute("d", buildTopWavePath(1));
      root.classList.add("is-visible", "is-content-in");
      listRef.current?.querySelectorAll<HTMLElement>(".ape-svg-char").forEach((ch) => {
        ch.style.transform = "";
      });
      closeButtonRef.current?.focus({ preventScroll: true });
      return;
    }

    animatingRef.current = true;
    resetCharsHidden();

    const start = performance.now();
    const total = 840;
    let revealed = false;

    cancelAnimationFrame(rafRef.current);
    const frame = (now: number) => {
      const elapsed = now - start;
      const pBack = easeInOutCubic(Math.min(1, elapsed / (total * 0.78)));
      const pFront = easeInOutCubic(
        Math.min(1, Math.max(0, (elapsed - 105) / (total * 0.82))),
      );

      back.setAttribute("d", buildTopWavePath(pBack));
      front.setAttribute("d", buildTopWavePath(pFront));

      if (!revealed && pFront > 0.62) {
        revealed = true;
        root.classList.add("is-visible", "is-content-in");
        animateCharsIn();
        closeButtonRef.current?.focus({ preventScroll: true });
      }

      if (elapsed < total) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        back.setAttribute("d", buildTopWavePath(1));
        front.setAttribute("d", buildTopWavePath(1));
        animatingRef.current = false;
      }
    };
    rafRef.current = requestAnimationFrame(frame);
  };

  const closeMenu = (restoreFocus = false, immediate = false) => {
    const root = rootRef.current;
    const back = waveBackRef.current;
    const front = waveFrontRef.current;
    if (!root || !back || !front) return;
    if (!isOpenRef.current && !animatingRef.current) return;

    const reduced =
      immediate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    isOpenRef.current = false;
    setMenuOpen(false);
    document.body.style.overflow = "";
    cancelAnimationFrame(rafRef.current);
    cancelCharAnimations();
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (reduced) {
      root.classList.remove("is-content-in", "is-visible", "is-open", "is-mounted");
      back.setAttribute("d", buildTopWavePath(0));
      front.setAttribute("d", buildTopWavePath(0));
      resetCharsHidden();
      animatingRef.current = false;
      if (restoreFocus) buttonRef.current?.focus({ preventScroll: true });
      return;
    }

    animatingRef.current = true;
    root.classList.remove("is-content-in");

    listRef.current?.querySelectorAll<HTMLElement>(".ape-svg-char").forEach((ch) => {
      ch.style.transition = "transform 0.24s cubic-bezier(0.55, 0, 1, 0.45)";
      ch.style.transform = "translateY(-115%) rotate(-4deg)";
    });

    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      root.classList.remove("is-visible");
      const start = performance.now();
      const total = 700;

      const frame = (now: number) => {
        const elapsed = now - start;
        const pFront = 1 - easeInOutCubic(Math.min(1, elapsed / (total * 0.78)));
        const pBack =
          1 - easeInOutCubic(Math.min(1, Math.max(0, (elapsed - 90) / (total * 0.82))));

        front.setAttribute("d", buildTopWavePath(pFront));
        back.setAttribute("d", buildTopWavePath(pBack));

        if (elapsed < total) {
          rafRef.current = requestAnimationFrame(frame);
        } else {
          front.setAttribute("d", buildTopWavePath(0));
          back.setAttribute("d", buildTopWavePath(0));
          root.classList.remove("is-open", "is-mounted");
          resetCharsHidden();
          animatingRef.current = false;
          if (restoreFocus) {
            buttonRef.current?.focus({ preventScroll: true });
          }
        }
      };
      rafRef.current = requestAnimationFrame(frame);
    }, 140);
  };

  useEffect(() => {
    if (!menuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      cancelCharAnimations();
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div className={`ape-menu ${menuOpen ? "is-open" : ""}`}>
      {/* Existing Navbar Trigger Button (kept identical for GSAP navbar pill) */}
      <button
        ref={buttonRef}
        type="button"
        className="ape-menu-trigger"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="ape-menu-panel"
        onClick={() => (isOpenRef.current ? closeMenu(true) : openMenu())}
      >
        <span className="ape-menu-bar" />
        <span className="ape-menu-bar" />
      </button>

      {/* Fullscreen Morphing Curved SVG Wave Menu */}
      {createPortal(
        <div
          ref={rootRef}
          className="ape-svg-menu-root"
          aria-hidden={!menuOpen}
          inert={!menuOpen}
        >
          <svg
            className="ape-svg-wipe"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              ref={waveBackRef}
              className="ape-svg-wave-back"
              d="M0 0 L100 0 L100 0 Q50 0 0 0 Z"
            />
            <path
              ref={waveFrontRef}
              className="ape-svg-wave-front"
              d="M0 0 L100 0 L100 0 Q50 0 0 0 Z"
            />
          </svg>

          <nav
            id="ape-menu-panel"
            className="ape-svg-menu-panel"
            aria-label="Fullscreen navigation"
          >
            {/* Top Bar: bare wordmark left | bare CLOSE right */}
            <div className="ape-svg-menu-top">
              <a
                href="#home"
                className="ape-svg-menu-brand"
                aria-label="Ayush Pharma and Engineering home"
                onClick={() => closeMenu(false)}
              >
                <span className="ape-svg-menu-brand-mark" aria-hidden="true" />
              </a>

              <button
                ref={closeButtonRef}
                type="button"
                className="ape-svg-menu-close"
                onClick={() => closeMenu(true)}
                aria-label="Close navigation menu"
              >
                CLOSE
              </button>
            </div>

            {/* Body: Contact bottom-left | Giant lowercase stack right */}
            <div className="ape-svg-menu-body">
              <div className="ape-svg-contact">
                <p className="ape-svg-contact-label">GET IN TOUCH</p>
                <a
                  href="mailto:info@ayushpharmaeng.com"
                  className="ape-svg-contact-primary"
                >
                  info@ayushpharmaeng.com
                </a>
                <a
                  href="tel:+919370111116"
                  className="ape-svg-contact-primary"
                >
                  +91 93701 11116
                </a>
                <address className="ape-svg-contact-address">
                  Plot No. 407, Eknathnagar, Usmanpura
                  <br />
                  Chhatrapati Sambhaji Nagar, MH 431001
                </address>
              </div>

              <div ref={listRef} className="ape-svg-menu-list">
                {items.map((item) => {
                  const displayLabel = formatShortLabel(item);
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      className="ape-svg-menu-link"
                      onClick={(event) => {
                        const eventName =
                          item.href === "/about"
                            ? "ayush:open-about"
                            : item.href === "/services"
                              ? "ayush:open-services"
                              : item.href === "/experts"
                                ? "ayush:open-experts"
                                : item.href === "/contact"
                                  ? "ayush:open-contact"
                                  : null;

                        if (
                          eventName &&
                          !event.defaultPrevented &&
                          event.button === 0 &&
                          !event.metaKey &&
                          !event.ctrlKey &&
                          !event.shiftKey &&
                          !event.altKey
                        ) {
                          const req = new CustomEvent(eventName, {
                            cancelable: true,
                            detail: {
                              trigger: buttonRef.current ?? event.currentTarget,
                              inputMode: event.detail === 0 ? "keyboard" : "pointer",
                            },
                          });
                          if (!window.dispatchEvent(req)) {
                            event.preventDefault();
                          }
                          // Close cleanly behind the incoming route curtain (no Home flash)
                          const onExchange = () => {
                            window.removeEventListener("ayush:route-exchange", onExchange);
                            closeMenu(false, true);
                          };
                          window.addEventListener("ayush:route-exchange", onExchange);
                          window.setTimeout(() => {
                            window.removeEventListener("ayush:route-exchange", onExchange);
                            if (isOpenRef.current) closeMenu(false, true);
                          }, 1200);
                          return;
                        }

                        closeMenu(false);
                      }}
                    >
                      <span className="ape-svg-menu-label" aria-label={displayLabel}>
                        {Array.from(displayLabel).map((ch, ci) => (
                          <span
                            key={`${ch}-${ci}`}
                            className="ape-svg-char"
                            aria-hidden="true"
                          >
                            {ch === " " ? "\u00A0" : ch}
                          </span>
                        ))}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </nav>
        </div>,
        document.body,
      )}
    </div>
  );
}

export default LandingMenu;
