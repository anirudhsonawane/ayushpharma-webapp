import { useRef } from "react";

import { useServicesMotion } from "./services-motion";

import "../about-us/about-us.css";
import "./services.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING
   SERVICES — WHITE EDITORIAL EXPERIENCE
========================================= */

type Service = {
  id: string;
  title: string[];
  image: string;
  alt: string;
  details: string[];
};

const SERVICES: Service[] = [
  {
    id: "01",
    title: ["Airflow", "Visualisation"],
    image: "/assets/images/services/airflow-visualisation.webp",
    alt: "Airflow visualisation in a pharmaceutical cleanroom",
    details: [
      "Multi-angle videography (smoke study)",
      "Dynamic & static smoke studies",
      "EU GMP Annex 1 aligned",
      "ISO 14644-3, -4 standards",
    ],
  },
  {
    id: "02",
    title: ["Aseptic Process", "Simulation"],
    image: "/assets/images/services/aseptic-process.webp",
    alt: "Pharmaceutical aseptic manufacturing equipment",
    details: [
      "Media fill multi-angle capture",
      "On-site intervention review",
      "EU GMP Annex 1 & FDA Guidance",
      "Audit-ready documentation",
    ],
  },
  {
    id: "03",
    title: ["Pure Steam &", "Gas Sampling"],
    image: "/assets/images/services/airflow-testing.webp",
    alt: "Pure steam and compressed gas testing equipment",
    details: [
      "Pure steam quality testing",
      "Compressed air & nitrogen sampling",
      "EN 285 · HTM 2010 · ISPE Guide",
      "ISO 8573 & EU GMP Annex 1",
    ],
  },
  {
    id: "04",
    title: ["HVAC & Thermal", "Validation"],
    image: "/assets/images/services/cleanroom-validation.webp",
    alt: "Pharmaceutical cleanroom HVAC and thermal validation environment",
    details: [
      "Autoclave, DHS, Tunnel & Lyophilizer",
      "Thermal mapping & qualification",
      "HVAC & HEPA integrity validation",
      "EN 285 & ASHRAE standards",
    ],
  },
  {
    id: "05",
    title: ["CSV, PLC &", "Consultancy"],
    image: "/assets/images/services/technical-consultancy.webp",
    alt: "Technical specialists reviewing pharmaceutical CSV and GxP documentation",
    details: [
      "Computer System & PLC Validation",
      "21 CFR Part 11 & EU GMP Annex 11",
      "GxP documentation & training",
      "Dedicated regulatory audit support",
    ],
  },
];

/* =========================================
   MONUMENTAL SERVICES WORDMARK

   Shared typography with About Us.
========================================= */

function ServicesWordmark() {
  return (
    <h2
      id="services-title"
      className="ape-about-title ape-services-title"
      aria-label="Services"
    >
      <svg
        className="ape-about-wordmark ape-services-wordmark"
        viewBox="0 0 1000 212"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <text x="8" y="185" textLength="984" lengthAdjust="spacingAndGlyphs">
          SERVICES
        </text>
      </svg>
    </h2>
  );
}

/* =========================================
   SERVICES INTRODUCTION
========================================= */

function ServicesIntroduction() {
  return (
    <div className="ape-services-introduction">
      <div className="ape-services-label-mask">
        <span className="ape-services-label">[ENGINEERING WITH PRECISION]</span>
      </div>

      <div className="ape-services-intro-content">
        <div className="ape-services-copy-mask">
          <p className="ape-services-intro-copy">
            Our pharmaceutical engineering solutions are driven by technical
            expertise, precision and an uncompromising commitment to quality.
          </p>
        </div>

        <div className="ape-services-cta-mask">
          <a href="/contact" className="ape-services-cta">
            <span>Discuss a project</span>

            <span className="ape-services-cta-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12H19M12 5L19 12L12 19"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}

/* =========================================
   INDIVIDUAL SERVICE ROW

   Compatible with Sequential Ink Reveal.
========================================= */

function ServiceRow({ service }: { service: Service }) {
  return (
    <article
      className="ape-service-row"
      aria-labelledby={`ape-service-${service.id}`}
    >
      <div className="ape-service-index-mask">
        <span className="ape-service-index" aria-hidden="true">
          [{service.id}]
        </span>
      </div>

      <div className="ape-service-content">
        <div className="ape-service-header">
          <h3 id={`ape-service-${service.id}`} className="ape-service-heading">
            {service.title.map((line) => (
              <span className="ape-service-heading-mask" key={line}>
                <span className="ape-service-heading-line">{line}</span>
              </span>
            ))}
          </h3>

          <figure className="ape-service-image">
            <div className="ape-service-image-mask">
              <img
                src={service.image}
                alt={service.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
                width={690}
                height={300}
              />
            </div>
          </figure>
        </div>

        <div className="ape-service-divider" aria-hidden="true" />

        <ul className="ape-service-details">
          {service.details.map((detail) => (
            <li className="ape-service-detail-mask" key={detail}>
              <span className="ape-service-detail">{detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/* =========================================
   MASTER SERVICES COMPONENT
========================================= */

export default function Services() {
  const sectionRef = useRef<HTMLElement>(null);

  useServicesMotion(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="ape-services"
      aria-labelledby="services-title"
    >
      <div className="ape-services-canvas">
        <ServicesWordmark />

        <ServicesIntroduction />

        <div className="ape-services-list">
          {SERVICES.map((service) => (
            <ServiceRow key={service.id} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
