import type { CSSProperties } from "react";

import "./servicesStyle.css";

const SERVICES = [
  {
    id: "airflow-visualisation",
    number: "01",
    title: "Airflow Visualisation",
    description: "Smoke studies for critical environments.",
  },
  {
    id: "aseptic-process-simulation",
    number: "02",
    title: "Aseptic Process Simulation",
    description: "Supporting aseptic process evaluation.",
  },
  {
    id: "airflow-testing",
    number: "03",
    title: "Airflow Testing",
    description: "Airflow performance assessment.",
  },
  {
    id: "cleanroom-validation",
    number: "04",
    title: "Cleanroom Validation",
    description: "Controlled environment qualification.",
  },
  {
    id: "technical-consultancy",
    number: "05",
    title: "Technical Consultancy",
    description: "Engineering expertise. Practical solutions.",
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
        {/* Services introduction */}

        <div className="services-opening">
          <div className="services-opening-meta">
            <span>03 / OUR SERVICES</span>
            <span>EST. 2012</span>
          </div>

          <header className="services-header">
            <h2 id="services-heading" className="services-heading">
              <span>Expertise meets</span>

              <span>
                precision
                <i className="services-punctuation">.</i>
              </span>
            </h2>
          </header>

          <div className="services-scroll-hint" aria-hidden="true">
            Scroll to explore
            <span>↓</span>
          </div>
        </div>

        {/* Two-column sticky composition */}

        <div className="services-composition">
          <div
            className="services-stack"
            aria-label="Our specialised services"
            style={
              {
                "--stack-last-index": SERVICES.length,
              } as CSSProperties
            }
          >
            {/* Five specialised services */}

            {SERVICES.map((service, index) => (
              <article
                key={service.id}
                className="services-stack-card"
                data-service-id={service.id}
                style={
                  {
                    "--stack-index": index,
                  } as CSSProperties
                }
                aria-labelledby={`service-title-${service.id}`}
              >
                <div className="services-stack-surface">
                  <div className="services-card-copy">
                    <h3
                      id={`service-title-${service.id}`}
                      className="services-card-title"
                    >
                      {service.title}
                    </h3>

                    <p className="services-card-description">
                      {service.description}
                    </p>
                  </div>

                  <span className="services-card-number" aria-hidden="true">
                    {service.number}
                  </span>
                </div>
              </article>
            ))}

            {/* Sixth card — Contact CTA */}

            <article
              className="services-stack-card services-stack-card-final"
              data-service-id="lets-talk"
              style={
                {
                  "--stack-index": SERVICES.length,
                } as CSSProperties
              }
            >
              <a
                href="#contact"
                className="services-stack-surface services-talk-link"
                aria-label="Let's Talk — Contact Ayush Pharma and Engineering"
              >
                <span className="services-talk-eyebrow">
                  HAVE A PROJECT IN MIND?
                </span>

                <div className="services-talk-copy">
                  <h3 className="services-talk-heading">
                    Let's Talk
                    <span>.</span>
                  </h3>

                  <p className="services-talk-description">
                    Your requirements. Our expertise.
                  </p>
                </div>

                <div className="services-talk-footer">
                  <span className="services-card-arrow" aria-hidden="true">
                    <ArrowIcon />
                  </span>
                </div>
              </a>
            </article>
          </div>

          {/* Right-hand editorial statement */}

          <aside className="services-statement">
            <span className="services-statement-label">WHAT WE DO</span>

            <h3 className="services-statement-heading">
              <span>Precision in</span>

              <span>
                every process
                <i className="services-punctuation">.</i>
              </span>
            </h3>

            <p className="services-statement-description">
              <span>Five specialised services.</span>

              <span>One commitment to excellence.</span>
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
