import LandingPage from "../components/landing-pg/landing-page";
import AboutUs from "../components/about-us/about-us";
import Excellence from "../components/excellence/excellence";
import Services from "../components/services/services";
import TrustedClients from "../components/trustedClients/trustedClients";
import Footer from "../components/footer/footer";

export default function Home() {
  return (
    <>
      <LandingPage />
      <AboutUs />
      <Excellence />
      <Services />
      <TrustedClients />
      <Footer />
    </>
  );
}
