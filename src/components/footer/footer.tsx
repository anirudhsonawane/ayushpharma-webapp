import { useRef } from "react";

import type { MouseEvent } from "react";

import { useFooterMotion } from "./footer-motion";

import "./footerStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   CHROMATIC HORIZON FOOTER
========================================= */

const EMAIL = "info@ayushpharmaeng.com";

const CONTACT_ROUTE = "/contact";
const ABOUT_ROUTE = "/about";
const SERVICES_ROUTE = "/services";
const EXPERTS_ROUTE = "/experts";

const CONTACT_NAVIGATION_EVENT = "ayush:open-contact";
const ABOUT_NAVIGATION_EVENT = "ayush:open-about";
const SERVICES_NAVIGATION_EVENT = "ayush:open-services";
const EXPERTS_NAVIGATION_EVENT = "ayush:open-experts";

const PHONES = [
  {
    label: "+91 93701 11116",
    href: "tel:+919370111116",
  },
  {
    label: "+91 93702 22223",
    href: "tel:+919370222223",
  },
];

/* =========================================
   WEBSITE NAVIGATION
========================================= */

const NAVIGATION = [
  {
    label: "Home",
    href: "#home",
  },
  {
    label: "About",
    href: ABOUT_ROUTE,
  },
  {
    label: "Services",
    href: SERVICES_ROUTE,
  },
  {
    label: "Our Experts",
    href: EXPERTS_ROUTE,
  },
  {
    label: "Contact",
    href: CONTACT_ROUTE,
  },
];

/* =========================================
   SHARED CONTACT PAGE TRANSITION
========================================= */

function dispatchRouteEvent(
  event: MouseEvent<HTMLAnchorElement>,
  eventName: string,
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

function handleContactNavigation(event: MouseEvent<HTMLAnchorElement>) {
  dispatchRouteEvent(event, CONTACT_NAVIGATION_EVENT);
}

function handleAboutNavigation(event: MouseEvent<HTMLAnchorElement>) {
  dispatchRouteEvent(event, ABOUT_NAVIGATION_EVENT);
}

function handleServicesNavigation(event: MouseEvent<HTMLAnchorElement>) {
  dispatchRouteEvent(event, SERVICES_NAVIGATION_EVENT);
}

function handleExpertsNavigation(event: MouseEvent<HTMLAnchorElement>) {
  dispatchRouteEvent(event, EXPERTS_NAVIGATION_EVENT);
}

/* =========================================
   EDITORIAL ARROW
========================================= */

function ArrowIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M4 16H27M18 7L27 16L18 25"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* =========================================
   CONTACT LINK
========================================= */

function ContactLink({
  href,
  text,
  note,
}: {
  href: string;
  text: string;
  note: string;
}) {
  const isContactLink = href === CONTACT_ROUTE;

  return (
    <a
      className="aurora-contact-link"
      href={href}
      onClick={isContactLink ? handleContactNavigation : undefined}
    >
      <span className="aurora-link-note" aria-hidden="true">
        {note}
      </span>

      <span className="aurora-link-text">{text}</span>
    </a>
  );
}

/* =========================================
   MAIN FOOTER COMPONENT
========================================= */

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useFooterMotion(footerRef);

  return (
    <footer
      ref={footerRef}
      className="monumental-footer"
      id="contact"
      aria-labelledby="footer-heading"
    >
      <div className="monumental-footer-curtain">
        {/* ===============================
            CHROMATIC GRADIENT HORIZON
        =============================== */}

        <div className="aurora-gradient" aria-hidden="true" />

        {/* ===============================
            MAIN EDITORIAL GRID
        =============================== */}

        <div className="monumental-footer-top">
          {/* COLUMN 01 — BRAND & CONTACT */}

          <div className="aurora-contact-column">
            <a
              href="#home"
              className="aurora-brand"
              aria-label="Ayush Pharma and Engineering — Home"
            >
              <img src="/assets/brand/ap-white.png" alt="" draggable={false} />

              <span>
                AYUSH PHARMA
                <br />
                &amp; ENGINEERING
              </span>
            </a>

            <h2
              id="footer-heading"
              className="aurora-section-label"
              tabIndex={-1}
            >
              Contact
            </h2>

            <div className="aurora-contact-links">
              <ContactLink
                href={PHONES[0].href}
                text={PHONES[0].label}
                note="Call"
              />

              <ContactLink
                href={`mailto:${EMAIL}`}
                text="EMAIL US"
                note="Write"
              />

              <ContactLink
                href={CONTACT_ROUTE}
                text="LET’S CONNECT"
                note="Enquire"
              />
            </div>
          </div>

          {/* COLUMN 02 — MAIN PAGES */}

          <nav
            className="monumental-footer-navigation"
            aria-label="Footer navigation"
          >
            <p className="aurora-section-label">(MAIN PAGES)</p>

            {NAVIGATION.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={
                  item.href === CONTACT_ROUTE
                    ? handleContactNavigation
                    : item.href === ABOUT_ROUTE
                      ? handleAboutNavigation
                      : item.href === SERVICES_ROUTE
                        ? handleServicesNavigation
                        : item.href === EXPERTS_ROUTE
                          ? handleExpertsNavigation
                          : undefined
                }
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* COLUMN 03 — OFFICE */}

          <div className="monumental-footer-location">
            <p className="aurora-section-label">(OFFICE)</p>

            <address>
              Plot No. 407, Eknathnagar,
              <br />
              Usmanpura, Chhatrapati
              <br />
              Sambhaji Nagar — 431001,
              <br />
              Maharashtra, India.
            </address>

            <p className="aurora-section-label aurora-phone-label">(PHONE)</p>

            <div className="aurora-phone-list">
              {PHONES.map((phone) => (
                <a key={phone.href} href={phone.href}>
                  {phone.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* ===============================
            BOTTOM EDITORIAL WORDMARK
        =============================== */}

        <div className="monumental-footer-brand">
          <div className="monumental-footer-brand-mask">
            <div className="monumental-footer-wordmark">
              <a className="aurora-email" href={`mailto:${EMAIL}`}>
                <ArrowIcon />

                <span>{EMAIL.toUpperCase()}</span>
              </a>
            </div>
          </div>

          {/* COPYRIGHT & BOTTOM NAVIGATION */}

          <div className="monumental-footer-subtitle-mask">
            <div className="monumental-footer-subtitle">
              <div className="aurora-bottom-rule" aria-hidden="true" />

              <div className="monumental-footer-bottom">
                <p>
                  © {new Date().getFullYear()} Ayush Pharma &amp; Engineering.
                  All rights reserved.
                </p>
                <a href="#home" className="monumental-footer-back-top">
                  Back to top
                  <span aria-hidden="true">↑</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
