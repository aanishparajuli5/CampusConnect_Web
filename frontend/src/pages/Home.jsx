import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";
import Gallery from "../components/landing/Gallery";
import HowItWorks from "../components/landing/HowItWorks";
import CallToAction from "../components/landing/CallToAction";

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <Gallery />
      <HowItWorks />
      <CallToAction />
    </>
  );
}
