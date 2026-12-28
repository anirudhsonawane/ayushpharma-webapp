import { Fragment, useRef } from "react";

import { useExcellenceMotion } from "./excellence-motion";

import "./excellence.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   EXPERIENCE & EXCELLENCE
   AWSMD EDITORIAL EXPERIENCE
========================================= */

const STATISTICS = [
  {
    id: "experience",
    label: "Years combined experience",
    value: "18+",
  },
  {
    id: "disciplines",
    label: "Validation services",
    value: "07",
  },
  {
    id: "established",
    label: "Established in",
    value: "2012",
  },
];

const DIGIT_SEQUENCE = [1, 8, 6, 0, 9, 3, 4, 5, 7, 2];

/* =========================================
   INDIVIDUAL WORD MASK
========================================= */

function RevealWords({
  text,
  italic = false,
}: {
  text: string;
  italic?: boolean;
}) {
  return (
    <>
      {text.split(" ").map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          {index > 0 && " "}

          <span className="ape-excellence-word-mask">
            <span
              className={
                italic
                  ? "ape-excellence-word ape-excellence-word-italic"
                  : "ape-excellence-word"
              }
            >
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </>
  );
}

/* =========================================
   DISCOVER EXPERTISE
========================================= */

function DiscoverButton() {
  return (
    <a
      href="#excellence-statistics"
      className="ape-excellence-discover"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }

        const target = document.getElementById("excellence-statistics");

        if (!target) return;

        event.preventDefault();

        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        target.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "center",
        });
      }}
    >
      <span className="ape-excellence-discover-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M12 5V19M6 13L12 19L18 13"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <span>Discover our expertise</span>
    </a>
  );
}

/* =========================================
   ASYMMETRIC EDITORIAL INTRODUCTION
========================================= */

function ExcellenceIntroduction() {
  return (
    <header className="ape-excellence-header">
      {/* LEFT COLUMN */}

      <div className="ape-excellence-left">
        <div className="ape-excellence-mask">
          <DiscoverButton />
        </div>
      </div>

      {/* CENTER COLUMN */}

      <div className="ape-excellence-main">
        <p className="ape-excellence-eyebrow">
          <RevealWords text="EXPERIENCE & EXCELLENCE" />
        </p>

        <h2
          id="excellence-title"
          className="ape-excellence-headline"
          aria-label="Our engineering expertise brings precision to every pharmaceutical process."
        >
          <span className="ape-excellence-headline-line" aria-hidden="true">
            <RevealWords text="Our" />{" "}
            <RevealWords text="engineering expertise" italic />
          </span>

          <span className="ape-excellence-headline-line" aria-hidden="true">
            <RevealWords text="brings precision to every" />
          </span>

          <span className="ape-excellence-headline-line" aria-hidden="true">
            <RevealWords text="pharmaceutical" />{" "}
            <span className="ape-excellence-word-mask">
              <span className="ape-excellence-word">
                process
                <span className="ape-excellence-accent">.</span>
              </span>
            </span>
          </span>
        </h2>
      </div>

      {/* RIGHT COLUMN */}

      <div className="ape-excellence-right">
        <p className="ape-excellence-description">
          <RevealWords text="ISO 9001:2015 certified CQV and validation support aligned with EU GMP Annex 1, WHO GMP, PIC/S and FDA guidelines." />
        </p>
      </div>
    </header>
  );
}

/* =========================================
   MECHANICAL ODOMETER

   Each digit has its own independent
   vertical numerical track.

   The final frame always contains
   the correct statistic.
========================================= */

function RollingNumber({ value }: { value: string }) {
  return (
    <span className="ape-excellence-number">
      <span className="ape-excellence-sr-only">{value}</span>

      <span className="ape-excellence-number-visual" aria-hidden="true">
        {Array.from(value).map((character, index) => {
          const isDigit = /^\d$/.test(character);

          if (!isDigit) {
            return (
              <span
                className="ape-excellence-symbol-mask"
                key={`symbol-${index}`}
              >
                <span className="ape-excellence-symbol">{character}</span>
              </span>
            );
          }

          const digit = Number(character);

          const frames = [...DIGIT_SEQUENCE, digit];

          return (
            <span className="ape-excellence-digit-mask" key={`digit-${index}`}>
              <span className="ape-excellence-digit-track">
                {frames.map((frame, frameIndex) => (
                  <span key={frameIndex} className="ape-excellence-digit">
                    {frame}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

/* =========================================
   STATISTICS LABEL
========================================= */

function StatisticLabel({ text }: { text: string }) {
  return (
    <span className="ape-excellence-stat-label">
      <RevealWords text={text} />
    </span>
  );
}

/* =========================================
   EDITORIAL STATISTICS
========================================= */

function ExcellenceStatistics() {
  return (
    <div id="excellence-statistics" className="ape-excellence-statistics">
      {/* TOP LABELS */}

      <div className="ape-excellence-stat-labels" aria-hidden="true">
        <StatisticLabel text="Our expertise in numbers" />

        {STATISTICS.map((statistic) => (
          <StatisticLabel key={statistic.id} text={statistic.label} />
        ))}
      </div>

      {/* FIRST HORIZONTAL DIVIDER */}

      <div
        className="ape-excellence-divider ape-excellence-divider-top"
        aria-hidden="true"
      />

      {/* MAIN STATISTICS ROW */}

      <div className="ape-excellence-stat-values">
        <div className="ape-excellence-stat-intro">
          <span className="ape-excellence-stat-copy">
            <RevealWords text="Built on experience." />
          </span>

          <span className="ape-excellence-stat-copy">
            <RevealWords text="Driven by quality." />
          </span>
        </div>

        {STATISTICS.map((statistic, index) => (
          <div
            className="ape-excellence-stat"
            key={statistic.id}
            role="group"
            aria-label={statistic.label}
            data-statistic={statistic.id}
          >
            {/* MOBILE LABEL */}

            <span className="ape-excellence-mobile-label" aria-hidden="true">
              <RevealWords text={statistic.label} />
            </span>

            {/* INDEPENDENT ROLLING NUMBER */}

            <RollingNumber value={statistic.value} />

            {/* RIGHT EDITORIAL COPY */}

            {index === STATISTICS.length - 1 && (
              <div className="ape-excellence-stat-outro">
                <span className="ape-excellence-stat-copy">
                  <RevealWords text="Precision in" />
                </span>

                <span className="ape-excellence-stat-copy">
                  <RevealWords text="every detail." />
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* SECOND HORIZONTAL DIVIDER */}

      <div
        className="ape-excellence-divider ape-excellence-divider-bottom"
        aria-hidden="true"
      />
    </div>
  );
}

/* =========================================
   MASTER SECTION
========================================= */

export default function Excellence() {
  const sectionRef = useRef<HTMLElement>(null);

  useExcellenceMotion(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="excellence"
      className="ape-excellence"
      aria-labelledby="excellence-title"
    >
      <div className="ape-excellence-canvas">
        <ExcellenceIntroduction />

        <ExcellenceStatistics />
      </div>
    </section>
  );
}
