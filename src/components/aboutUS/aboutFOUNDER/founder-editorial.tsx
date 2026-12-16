import "./founder-editorial.css";

const FOUNDER = {
  firstName: "Anand",
  lastName: "Sonawane",
  fullName: "Anand Uttam Sonawane",

  image: "/assets/images/founder.png",

  introduction:
    "Founder of AYUSH Pharma & Engineering. Bringing technical expertise and precision to critical pharmaceutical environments.",

  biography:
    "Experience, integrity and a commitment to quality are the foundations of AYUSH Pharma & Engineering. Our vision is to bring precision, reliability and consistency to pharmaceutical engineering.",
} as const;

const EXPERTISE = [
  "Pharmaceutical validation",
  "Airflow visualisation",
  "Aseptic process simulation",
];

export default function FounderEditorial() {
  return (
    <section
      id="experts"
      className="about-editorial-unit founder-editorial-stage"
      aria-labelledby="founder-profile-title"
    >
      <div className="founder-editorial-scrollport">
        {/* FOUNDER — MONUMENTAL PROFILE */}

        <div className="founder-editorial-opening">
          <header className="fe-meta">
            <span>05 / THE FOUNDER</span>

            <span>AYUSH PHARMA &amp; ENGINEERING</span>
          </header>

          <div className="fe-main-grid">
            {/* LEFT EDITORIAL CONTENT */}

            <div className="fe-identity">
              <div className="fe-introduction">
                <span className="fe-small-label">(Intro)</span>

                <p>{FOUNDER.introduction}</p>
              </div>

              {/* MONUMENTAL FOUNDER NAME */}

              <h2
                id="founder-profile-title"
                className="fe-name"
                aria-label={FOUNDER.fullName}
              >
                <span className="fe-name-mask" aria-hidden="true">
                  <span className="fe-name-line">{FOUNDER.firstName}</span>
                </span>

                <span className="fe-name-mask" aria-hidden="true">
                  <span className="fe-name-line">{FOUNDER.lastName}</span>
                </span>
              </h2>

              {/* PROFESSIONAL INFORMATION */}

              <dl className="fe-information">
                <div className="fe-information-item">
                  <dt>Expertise</dt>

                  {EXPERTISE.map((item) => (
                    <dd key={item}>{item}</dd>
                  ))}
                </div>

                <div className="fe-information-item">
                  <dt>Based in</dt>

                  <dd>Chhatrapati Sambhajinagar, Maharashtra, India.</dd>
                </div>

                <div className="fe-information-item">
                  <dt>Company established</dt>

                  <dd className="fe-establishment">
                    <span className="fe-status-dot" aria-hidden="true" />
                    2012
                  </dd>
                </div>
              </dl>
            </div>

            {/* RIGHT EDITORIAL PORTRAIT */}

            <figure className="fe-portrait">
              <div className="fe-portrait-index">
                <span>/ FOUNDER</span>
                <span>01</span>
              </div>

              <div className="fe-portrait-mask">
                <img
                  src={FOUNDER.image}
                  alt={`${FOUNDER.fullName}, Founder of AYUSH Pharma and Engineering`}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              </div>

              <figcaption>
                <span>{FOUNDER.fullName}</span>

                <span>Founder</span>
              </figcaption>
            </figure>
          </div>

          <footer className="fe-footer">
            <span>BUILT ON EXPERIENCE.</span>

            <span>CONTINUE SCROLLING ↓</span>
          </footer>
        </div>

        {/* FOUNDER — OUR VISION */}

        <div
          id="founder-vision"
          className="founder-editorial-biography"
          aria-labelledby="fe-vision-heading"
        >
          <header className="fe-meta">
            <span>06 / OUR VISION</span>
            <span>PRECISION WITH PURPOSE.</span>
          </header>

          <div className="fe-biography-grid">
            <h3 id="fe-vision-heading" className="fe-biography-label">
              (Our Vision)
            </h3>

            <div className="fe-biography-content">
              <p className="fe-biography-statement" data-founder-ink>
                {FOUNDER.biography.split(" ").map((word, index) => (
                  <span key={index}>
                    <span className="fe-ink-word">{word}</span>{" "}
                  </span>
                ))}
              </p>

              <div className="fe-biography-attribution">
                <span>{FOUNDER.fullName}</span>

                <span>Founder — AYUSH Pharma &amp; Engineering</span>
              </div>

              <a className="fe-editorial-link" href="#methodology">
                Explore our methodology
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M5 19L19 5M5 5H19V19"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </div>

          <footer className="fe-footer">
            <span>QUALITY. INTEGRITY. EXPERIENCE.</span>

            <span>OUR METHODOLOGY / NEXT</span>
          </footer>
        </div>
      </div>
    </section>
  );
}
