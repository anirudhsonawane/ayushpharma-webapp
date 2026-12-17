import LandingPage from "../components/landing-pg/landing-page";
import AboutUs from "../components/about-us/about-us";
import Services from "../components/services/services";
import TrustedClients from "../components/trustedClients/trustedClients";
import Footer from "../components/footer/footer";

export default function Home() {
  return (
    <>
      <LandingPage />
      <AboutUs />
      <Services />
      <TrustedClients />
      <Footer />
    </>
  );
}
