import { useRef } from "react";
import type { MouseEvent } from "react";

import { useTrustedClientsMotion } from "./trustedClients-motion";

import "./trustedClientsStyle.css";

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

const isPreview = clients.length === 0;

const items = isPreview
  ? Array.from({ length: 9 }, (_, i) => ({
      name: `Logo ${String(i + 1).padStart(2, "0")}`,
      logo: "",
    }))
  : clients;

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
   EDITORIAL CLIENT SHOWCASE
========================================= */

export default function TrustedClients() {
  const sectionRef = useRef<HTMLElement>(null);

  useTrustedClientsMotion(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="trusted-clients"
      className="ape-clients"
      aria-labelledby="ape-clients-title"
    >
      {/* EDITORIAL INTRODUCTION */}

      <header className="ape-clients-header">
        <p className="ape-clients-eyebrow">
          Pharmaceutical validation
          <br />
          &amp; engineering specialists
        </p>

        <h2 id="ape-clients-title" className="ape-clients-title">
          We engineer confidence
          <br className="ape-clients-break" /> through <em>precision</em> and
          <br className="ape-clients-break" /> technical excellence.
        </h2>

        <p className="ape-clients-label">
          {isPreview ? "Client logo preview — artwork pending" : "Our clients"}
        </p>
      </header>

      {/* HORIZONTAL LOGO STRIP */}

      <div
        className="ape-clients-viewport"
        tabIndex={0}
        role="region"
        aria-label={isPreview ? "Placeholder logo strip" : "Client logos"}
      >
        <ul className="ape-clients-track">
          {items.map((client, index) => (
            <li key={`${client.name}-${index}`} className="ape-clients-cell">
              {client.logo ? (
                <img
                  src={client.logo}
                  alt={client.name}
                  decoding="async"
                  draggable={false}
                />
              ) : (
                <span className="ape-clients-placeholder">{client.name}</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* MINIMAL CTA */}

      <div className="ape-clients-bottom">
        <p>
          Every collaboration begins with a commitment to quality.
          <br className="ape-clients-break" /> Together, we work towards safer,
          more reliable pharmaceutical environments.
        </p>

        <a href="/contact" onClick={openContact} className="ape-clients-cta">
          Discuss your project
          <span aria-hidden="true"> ↗</span>
        </a>
      </div>
    </section>
  );
}
