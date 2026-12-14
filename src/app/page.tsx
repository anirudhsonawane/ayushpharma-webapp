import LandingPage from "../components/landing-pg/landing-page";

import AboutUs from "../components/aboutUS/about-us";

import Footer from "../components/footer/footer";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   MAIN WEBSITE
========================================= */

export default function Home() {
  return (
    <>
      {/* EXISTING GSAP SCROLL EXPERIENCE */}

      <div className="ayush-cascade-track">
        <span id="about" className="ayush-about-anchor" aria-hidden="true" />

        <div className="ayush-cascade-viewport">
          <LandingPage />

          <AboutUs />
        </div>
      </div>

      {/* INDEPENDENT MONUMENTAL FOOTER */}

      <Footer />
    </>
  );
}
