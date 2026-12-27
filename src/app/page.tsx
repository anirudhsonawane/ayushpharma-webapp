import LandingPage from "../components/landing-pg/landing-page";
import AboutUs from "../components/about-us/about-us";
import Excellence from "../components/excellence/excellence";
import Services from "../components/services/services";
import TrustedClients from "../components/trustedClients/trustedClients";
import Footer from "../components/footer/footer";
import CustomCursor from "../components/custom-cursor/custom-cursor";
import AboutUsPage from "../components/about-us/aboutUS-page/about-us-page";
import ServicesPage from "../components/services/services-page/services-page";
import ExpertsPage from "../components/experts/experts-page/experts-page";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   MASTER WEBSITE EXPERIENCE

   Global cursor.
   Independent section animations.
   Existing contact route controller.
========================================= */

export default function Home() {
  return (
    <>
      {/* ===================================
          LANDING PAGE
      =================================== */}
      <LandingPage />

      {/* ===================================
          ABOUT US
      =================================== */}
      <AboutUs />

      {/* ===================================
          EXCELLENCE / WHY CHOOSE US
      =================================== */}
      <Excellence />

      {/* ===================================
          OUR SERVICES
      =================================== */}
      <Services />

      {/* ===================================
          TRUSTED CLIENTS
      =================================== */}
      <TrustedClients />

      {/* ===================================
          FOOTER
      =================================== */}
      <Footer />

      {/* ===================================
          GLOBAL MAGNETIC DOT CURSOR

          Mounted once for the entire site.

          Internally rendered through a
          document.body portal.
      =================================== */}
      <CustomCursor />

      {/* ===================================
          FULL ABOUT US PAGE (/about)
      =================================== */}
      <AboutUsPage />

      {/* ===================================
          FULL SERVICES PAGE (/services)
      =================================== */}
      <ServicesPage />

      {/* ===================================
          FULL EXPERTS PAGE (/experts)
      =================================== */}
      <ExpertsPage />
    </>
  );
}
