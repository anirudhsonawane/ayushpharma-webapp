import { useEffect, useRef } from "react";
import { initializeScrollController } from "../../scroll-engine/scroll-controller";
import Services from "../services/services";
import Methodology from "../methodology/methodology";
import CompanyOverview from "../companyOverview/company-overview";
import TrustedClients from "../trustedClients/trustedClients";
import "./aboutUS.css";
import "./about-content.css";

const STATEMENT =
  "We engineer confidence in critical pharmaceutical environments.";

function InkText({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, index) => (
        <span key={index}>
          <span className="about-ink-word">{word}</span>{" "}
        </span>
      ))}
    </>
  );
}

const CORPORATE_EXPERTISE = [
  {
    title: "Technical Expertise",
    description:
      "Pharmaceutical validation, airflow visualisation, aseptic process simulation, commissioning and qualification.",
  },
  {
    title: "Quality & Compliance",
    description:
      "Supporting GxP and GMP requirements through technical documentation, accuracy and consistent execution.",
  },
  {
    title: "End-to-End Support",
    description:
      "From requirement assessment and execution to technical reporting, training and audit support.",
  },
] as const;

const FOUNDER_CONTENT = {
  image: "/assets/images/founder.png",

  name: "ANAND UTTAM SONAWANE",

  chapter: "THE FOUNDER",

  headline: ["Our", "Vision"],

  micro: "ANAND UTTAM SONAWANE",

  eyebrow: "A MESSAGE FROM THE FOUNDER",

  statement: ["Built with experience", "Driven by belief."],

  description:
    "I believe that true excellence is built through experience, integrity and an unwavering commitment to quality. AYUSH represents a vision to bring precision and reliability to pharmaceutical engineering.",

  attribution: "FOUNDER",
};

export default function AboutUs() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const signatureRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const background = backgroundRef.current;
    const heading = headingRef.current;
    const signature = signatureRef.current;
    if (!section || !stage || !background || !heading || !signature) return;

    const html = document.documentElement;
    let cleanup: (() => void) | undefined;
    const sync = () => {
      if (html.classList.contains("is-loading")) {
        cleanup?.();
        cleanup = undefined;
      } else if (!cleanup) {
        cleanup = initializeScrollController({
          section,
          stage,
          background,
          signature,
          headingWords: Array.from(
            heading.querySelectorAll<HTMLElement>(".about-heading-word"),
          ),
        });
      }
    };
    const observer = new MutationObserver(sync);
    observer.observe(html, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("intro:complete", sync);
    sync();
    return () => {
      observer.disconnect();
      window.removeEventListener("intro:complete", sync);
      cleanup?.();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="about-page"
      aria-labelledby="about-heading"
    >
      <div ref={stageRef} className="about-stage about-editorial-stage">
        <div
          ref={backgroundRef}
          className="about-background"
          aria-hidden="true"
        />
        <div className="about-editorial-scrollport">
          <div className="about-editorial-opening about-editorial-panel">
            <header className="about-new-meta">
              <span>01 / WHO WE ARE</span>
              <span>EST. 2012 — INDIA</span>
            </header>
            <h2
              ref={headingRef}
              id="about-heading"
              className="about-heading"
              aria-label="About Us"
            >
              <span className="about-heading-mask" aria-hidden="true">
                <span className="about-heading-word">About</span>
              </span>
              <span className="about-heading-mask" aria-hidden="true">
                <span className="about-heading-word">
                  Us<span className="about-new-dot">.</span>
                </span>
              </span>
            </h2>
            <div className="about-new-intro">
              <div className="about-new-index">
                (01)
                <br />
                <span>
                  PHARMACEUTICAL
                  <br />
                  ENGINEERING &amp; VALIDATION
                </span>
              </div>
              <div className="about-new-intro-copy">
                <h3>
                  Precision defines
                  <br />
                  who we are<span className="about-new-dot">.</span>
                </h3>
                <p>
                  AYUSH Pharma &amp; Engineering specialises in airflow
                  visualisation, aseptic process simulation and pharmaceutical
                  validation.
                </p>
              </div>
            </div>
            <div className="about-new-footer">
              <span>INDEPENDENT EXPERTISE</span>
              <span>SCROLL TO DISCOVER ↓</span>
            </div>
          </div>
          <div
            className="about-new-manifesto about-editorial-panel"
            role="region"
            aria-label="Our approach"
          >
            <header className="about-new-meta">
              <span>02 / OUR APPROACH</span>
              <span>ENGINEERING CONFIDENCE</span>
            </header>
            <div className="about-ink-composition">
              <span className="about-new-index">(02)</span>
              <h3 className="about-ink-statement" data-about-ink>
                <InkText text={STATEMENT} />
              </h3>
            </div>
            <div className="about-new-support">
              <span className="about-new-label">
                BUILT ON EXPERIENCE.
                <br />
                DEFINED BY EXCELLENCE.
              </span>
              <div>
                <p>
                  Established in 2012, we combine technical expertise and
                  practical experience to support quality, reliability and
                  consistency in pharmaceutical engineering.
                </p>
                <p>
                  Our approach is defined by attention to detail in every
                  assignment.
                </p>
                <a className="about-new-link" href="#services">
                  Explore our expertise <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
            <footer className="about-new-footer">
              <span>QUALITY IN EVERY PROCESS.</span>
              <span ref={signatureRef}>
                A sister concern of ANIRUDH DIGITAL STUDIO
              </span>
            </footer>
          </div>

          <section
            className="about-corporate about-editorial-panel"
            aria-labelledby="about-corporate-heading"
          >
            <header className="about-new-meta">
              <span>03 / CORPORATE EXPERTISE</span>
              <span>AYUSH PHARMA &amp; ENGINEERING</span>
            </header>
            <h3 id="about-corporate-heading" className="about-corporate-title">
              Beyond
              <br />
              <span>compliance.</span>
            </h3>
            <div className="about-corporate-grid">
              <div className="about-corporate-identity">
                <div className="about-corporate-year">
                  2012<span className="about-new-dot">.</span>
                </div>
                <span className="about-new-label">YEAR OF ESTABLISHMENT</span>
                <div className="about-corporate-rule" aria-hidden="true" />
                <p>
                  Headquartered in Chhatrapati Sambhajinagar, Maharashtra,
                  India.
                </p>
              </div>
              <div className="about-corporate-details">
                {CORPORATE_EXPERTISE.map(({ title, description }, index) => (
                  <article className="about-corporate-item" key={title}>
                    <span className="about-corporate-number" aria-hidden="true">
                      0{index + 1} /
                    </span>
                    <div>
                      <h4>{title}</h4>
                      <p>{description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <footer className="about-new-footer">
              <span>PATIENT SAFETY · QUALITY · RELIABILITY</span>
              <a className="about-new-link" href="#services">
                Explore our services <span aria-hidden="true">↗</span>
              </a>
            </footer>
          </section>
        </div>
      </div>

      <Services />

      <Methodology />

      <CompanyOverview />

      <section
        className="about-editorial-unit about-unit-two founder-stage"
        aria-label="The Founder"
      >
        <div className="founder-dark-canvas" aria-hidden="true" />

        <div className="founder-white-canvas" aria-hidden="true" />

        <div className="founder-photo-panel" aria-hidden="true" />

        {/* =================================
            FOUNDER INTRODUCTION
        ================================= */}

        <div className="founder-cover" aria-hidden="true">
          <div
            className="founder-cover-header"
            hidden
            style={{ display: "none" }}
            aria-hidden="true"
          >
            <span className="founder-cover-chapter">
              <span className="founder-rose-dot" />
            </span>
          </div>

          <h2 className="founder-cover-heading" aria-label="Meet the Founder">
            <span className="founder-cover-about">MEET</span>

            <span className="founder-cover-title">
              <span className="founder-cover-the">THE</span>

              <span className="founder-cover-word">FOUNDER</span>
            </span>
          </h2>

          {/* LEFT GRADIENT BAND */}

          <div className="founder-cover-band founder-cover-band-left">
            <span>
              THE VISION
              <br />
              BEHIND
              <br />
              AYUSH PHARMA &amp;
              <br />
              ENGINEERING
              <span className="founder-punctuation">.</span>
            </span>
          </div>

          {/* RIGHT GRADIENT BAND */}

          <div className="founder-cover-band founder-cover-band-right">
            <span>
              BUILT WITH
              <br />
              EXPERIENCE
              <br />
              DRIVEN BY
              <br />
              BELIEF
              <span className="founder-punctuation">.</span>
            </span>
          </div>

          {/* FOUNDER IDENTITY */}

          <div className="founder-cover-index">
            <p>{FOUNDER_CONTENT.name}</p>

            <div className="founder-cover-designation">
              <span className="founder-rose-dot" aria-hidden="true" />

              {FOUNDER_CONTENT.attribution}
            </div>
          </div>

          <div
            className="founder-cover-circles founder-cover-circles-right"
            aria-hidden="true"
            hidden
            style={{ display: "none" }}
          >
            <span />
            <span />
            <span />
          </div>
        </div>

        {/* =================================
            SHARED FOUNDER PORTRAIT
        ================================= */}

        <div className="founder-shared-portrait">
          <img
            src={FOUNDER_CONTENT.image}
            alt="Anand Uttam Sonawane, Founder of AYUSH Pharma and Engineering"
            className="founder-portrait-image"
            loading="eager"
            decoding="async"
            draggable={false}
          />
        </div>

        {/* =================================
            FOUNDER PROFILE
        ================================= */}

        <div className="founder-profile">
          <header
            className="founder-profile-header"
            hidden
            aria-hidden="true"
            style={{ display: "none" }}
          >
            <span>
              <span className="founder-rose-dot" />
              THE FOUNDER
            </span>

            <span className="founder-profile-header-company">
              AYUSH PHARMA &amp; ENGINEERING
            </span>
          </header>

          <div className="founder-profile-content">
            <div
              className="founder-profile-role"
              hidden
              aria-hidden="true"
              style={{ display: "none" }}
            >
              <span className="founder-rose-dot" />

              {FOUNDER_CONTENT.attribution}
            </div>

            <h2 id="founder-profile-title" className="founder-profile-title">
              {FOUNDER_CONTENT.headline.join(" ")}
            </h2>

            <div className="founder-profile-quote" aria-hidden="true">
              “
            </div>

            <h3 className="founder-profile-statement">
              {FOUNDER_CONTENT.statement.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h3>

            <p className="founder-profile-description">
              {FOUNDER_CONTENT.description}
            </p>

            <div className="founder-profile-divider" aria-hidden="true" />

            <div
              className="founder-profile-attribution"
              hidden
              aria-hidden="true"
              style={{ display: "none" }}
            >
              <span className="founder-rose-dot" />
              AYUSH PHARMA &amp; ENGINEERING
            </div>
          </div>

          <div className="founder-portrait-caption">
            {FOUNDER_CONTENT.micro}
          </div>

          <footer
            className="founder-profile-footer"
            hidden
            aria-hidden="true"
            style={{ display: "none" }}
          >
            {FOUNDER_CONTENT.eyebrow}
          </footer>
        </div>
      </section>

      {/* =================================
          TRUSTED CLIENTS

          Founder Profile -> Trusted Clients
      ================================= */}

      <TrustedClients />
    </section>
  );
}
