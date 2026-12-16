import type { CSSProperties } from "react";

import "./servicesStyle.css";

const SERVICES = [
  {
    id: "airflow-visualisation",
    number: "01",
    title: "Airflow Visualisation",
    description:
      "Visualising airflow patterns through smoke studies in critical pharmaceutical environments to support contamination control and process evaluation.",
    capabilities: [
      "Airflow visualisation studies",
      "Smoke studies",
      "Airflow pattern assessment",
      "Technical documentation",
    ],
  },
  {
    id: "aseptic-process-simulation",
    number: "02",
    title: "Aseptic Process Simulation",
    description:
      "Supporting the evaluation of aseptic manufacturing processes through structured simulation, technical assessment and documentation.",
    capabilities: [
      "Aseptic process assessment",
      "Process simulation support",
      "Contamination control evaluation",
      "Technical reporting",
    ],
  },
  {
    id: "airflow-testing",
    number: "03",
    title: "Airflow Testing",
    description:
      "Assessing airflow performance to support reliable and controlled environmental conditions within pharmaceutical facilities.",
    capabilities: [
      "Air velocity measurement",
      "Airflow performance assessment",
      "Environmental evaluation",
      "Technical reporting",
    ],
  },
  {
    id: "cleanroom-validation",
    number: "04",
    title: "Cleanroom Validation",
    description:
      "Supporting the qualification and performance verification of controlled environments in accordance with applicable technical requirements.",
    capabilities: [
      "Cleanroom qualification",
      "Performance verification",
      "Controlled environment assessment",
      "Validation documentation",
    ],
  },
  {
    id: "technical-consultancy",
    number: "05",
    title: "Technical Consultancy",
    description:
      "Providing practical engineering guidance, technical expertise and documentation support throughout pharmaceutical validation projects.",
    capabilities: [
      "Technical consultancy",
      "Validation support",
      "Engineering documentation",
      "Audit support",
    ],
  },
] as const;

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 19L19 5M5 5H19V19"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Services() {
  return (
    <section
      id="services"
      className="about-editorial-unit services-stage"
      aria-labelledby="services-heading"
    >
      <div className="services-scrollport">
        <header className="services-editorial-opening">
          <div className="services-meta">
            <span>04 / OUR EXPERTISE</span>
            <span>PHARMACEUTICAL ENGINEERING</span>
          </div>

          <h2 id="services-heading" className="services-monument">
            Services offered<span>.</span>
          </h2>

          <div className="services-opening-bottom">
            <div className="services-opening-index">(04)</div>

            <p>
              Specialised expertise for critical pharmaceutical environments.
              Built on experience, driven by precision.
            </p>

            <span className="services-opening-hint">
              SCROLL TO EXPLORE
              <span aria-hidden="true">↓</span>
            </span>
          </div>
        </header>

        <div className="services-editorial-stack">
          {SERVICES.map((service, index) => (
            <article
              key={service.id}
              className="services-editorial-row"
              data-service-row
              data-service-id={service.id}
              style={
                {
                  "--row-index": index,
                } as CSSProperties
              }
              aria-labelledby={`service-${service.id}`}
            >
              <div className="services-row-header">
                <span className="services-row-number" aria-hidden="true">
                  {service.number}
                </span>

                <h3 id={`service-${service.id}`} className="services-row-title">
                  {service.title}
                </h3>

                <p className="services-row-description">
                  {service.description}
                </p>
              </div>

              <div className="services-row-content">
                <div className="services-row-spacer" aria-hidden="true" />

                <div className="services-capabilities">
                  <span className="services-capabilities-label">
                    OUR CAPABILITIES / {service.number}
                  </span>

                  <ul>
                    {service.capabilities.map((capability) => (
                      <li key={capability}>{capability}</li>
                    ))}
                  </ul>
                </div>

                <div className="services-row-mark" aria-hidden="true">
                  <ArrowIcon />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
