import { useEffect } from "react";
import HeroSection from "../components/home/HeroSection.jsx";
import HowItWorksSection from "../components/home/HowItWorksSection.jsx";
import TeamSection from "../components/home/TeamSection.jsx";
export default function HomePage() {
  useEffect(() => {
    document.documentElement.classList.add("landing-snap");
    return () => document.documentElement.classList.remove("landing-snap");
  }, []);

  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <TeamSection />
    </>
  );
}
