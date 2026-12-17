import LandingPage from "../components/landing-pg/landing-page";
import AboutUs from "../components/about-us/about-us";
import Services from "../components/services/services";
import Footer from "../components/footer/footer";

/* =========================================
   AYUSH PHARMA & ENGINEERING
   MASTER HOMEPAGE
========================================= */

export default function Home() {
  return (
    <>
      <LandingPage />
      <AboutUs />
      <Services />
      <Footer />
    </>
  );
}
