import { useRef, useState } from "react";

import type { MouseEvent } from "react";

import { useTrustedClientsMotion } from "./trustedClients-motion";

import "./trustedClientsStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   AWSMD EDITORIAL CLIENT SHOWCASE
========================================= */

/* =========================================
   AUTOMATIC CLIENT LOGO DISCOVERY
========================================= */

const artwork = import.meta.glob<string>("./logos/*.{svg,png,jpg,jpeg,webp}", {
  eager: true,

  query: "?url",

  import: "default",
});

const clients = Object.entries(artwork)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, logo]) => ({
    name: (path.split("/").pop() ?? "")
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]/g, " "),

    logo,
  }));

const PROFILE_CLIENTS = [
  "Wockhardt",
  "Lupin",
  "Intas Pharmaceuticals",
  "Gufic Biosciences",
  "Amneal Oncology",
  "Shilpa Biologicals",
  "Shilpa Medicare",
  "Aspiro Pharma",
  "Penam Biosciences",
  "Naprod Life Sciences",
  "Milan Laboratories",
  "Samrudh Pharmaceuticals",
  "Getwell Pharma",
  "Cleanstep Pharma",
  "Wockhardt Hospitals",
  "ESIC",
];

const isPreview = clients.length === 0;

const items = isPreview
  ? PROFILE_CLIENTS.map((name) => ({
      name,
      logo: "",
    }))
  : clients;

/* =========================================
   SEAMLESS MARQUEE CONFIGURATION

   Every group must be wider than the
   viewport to prevent visible gaps.
========================================= */

const MINIMUM_LOGOS = 9;

const REPEAT_COUNT = Math.max(
  1,

  Math.ceil(MINIMUM_LOGOS / items.length),
);

const sequence = Array.from(
  { length: REPEAT_COUNT },

  (_, repeatIndex) =>
    items.map((client, clientIndex) => ({
      ...client,

      key: `${repeatIndex}-${clientIndex}`,

      repeated: repeatIndex > 0,
    })),
).flat();

/* =========================================
   SHARED CONTACT PAGE TRANSITION
========================================= */

function openContact(event: MouseEvent<HTMLAnchorElement>) {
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

  const request = new CustomEvent("ayush:open-contact", {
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
   MAIN TRUSTED CLIENTS COMPONENT
========================================= */

export default function TrustedClients() {
  const sectionRef = useRef<HTMLElement>(null);

  const pausedRef = useRef(false);

  const [paused, setPaused] = useState(false);

  useTrustedClientsMotion(
    sectionRef,

    pausedRef,
  );

  const togglePlayback = () => {
    pausedRef.current = !pausedRef.current;

    setPaused(pausedRef.current);
  };

  return (
    <section
      ref={sectionRef}
      id="trusted-clients"
      className="ape-clients"
      aria-labelledby="ape-clients-title"
    >
      {/* =================================
          EDITORIAL HEADER
      ================================= */}

      <header className="ape-clients-header">
        <p className="ape-clients-eyebrow">
          Pharmaceutical validation
          <br />
          &amp; engineering specialists
        </p>

        {/* MASKED HEADLINE REVEAL */}

        <h2 id="ape-clients-title" className="ape-clients-title">
          <span className="ape-clients-title-mask">
            <span className="ape-clients-title-line">
              We engineer confidence
            </span>
          </span>

          <span className="ape-clients-title-mask">
            <span className="ape-clients-title-line">
              through <em>precision</em> and
            </span>
          </span>

          <span className="ape-clients-title-mask">
            <span className="ape-clients-title-line">
              technical excellence.
            </span>
          </span>
        </h2>

        <p className="ape-clients-label">
          Trusted by leading pharmaceutical organizations
        </p>
      </header>

      {/* =================================
          INFINITE CLIENT LOGO MARQUEE

          Two identical groups create
          a seamless bidirectional loop.
      ================================= */}

      <div className="ape-clients-marquee">
        <div
          className="ape-clients-viewport"
          id="ape-clients-logo-viewport"
          role="region"
          aria-label="Our pharmaceutical clients"
          tabIndex={0}
        >
          <div className="ape-clients-track">
            {Array.from(
              { length: 2 },

              (_, copyIndex) => (
                <ul
                  key={copyIndex}
                  className="ape-clients-group"
                  data-loop-copy={copyIndex}
                  aria-hidden={copyIndex > 0 ? true : undefined}
                >
                  {sequence.map((client) => (
                    <li
                      key={`${copyIndex}-${client.key}`}
                      className="ape-clients-cell"
                      data-repeat={client.repeated ? "true" : "false"}
                      aria-hidden={client.repeated ? true : undefined}
                    >
                      {client.logo ? (
                        <img
                          src={client.logo}
                          alt={client.name}
                          decoding="async"
                          draggable={false}
                        />
                      ) : (
                        <span className="ape-clients-placeholder">
                          {client.name}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ),
            )}
          </div>
        </div>

        {/* MINIMAL PLAYBACK CONTROL */}

        <button
          type="button"
          className="ape-clients-playback"
          onClick={togglePlayback}
          aria-pressed={paused}
          aria-label="Pause automatic logo rotation"
          aria-controls="ape-clients-logo-viewport"
        >
          {paused ? (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3L13 8L5 13Z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M5 3V13M11 3V13"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {/* =================================
          CHROMATIC INK REVEAL

          Both lines reveal independently
          from left to right.
      ================================= */}

      <div className="ape-clients-bottom">
        <p className="ape-clients-description">
          <span className="ape-clients-ink-line">
            Every collaboration begins with a commitment to quality.
          </span>

          <span className="ape-clients-ink-line">
            Together, we work towards safer, more reliable pharmaceutical
            environments.
          </span>
        </p>

        <div className="ape-clients-cta-mask">
          <a href="/contact" onClick={openContact} className="ape-clients-cta">
            Discuss your project
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
