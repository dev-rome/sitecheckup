import { AboutSection } from "@/components/home/about-section";
import { Faq } from "@/components/home/faq/faq";
import { Hero } from "@/components/home/hero";
import { HonestNumbers } from "@/components/home/honest-numbers/honest-numbers";
import { HowItWorks } from "@/components/home/how-it-works/how-it-works";
import { WhatWeCheck } from "@/components/home/what-we-check/what-we-check";
import { SimulatorTeaser } from "@/components/home/simulator/simulator-teaser";
import { MainNav } from "@/components/layout/main-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default function HomePage() {
  return (
    <>
      <SiteHeader>
        <MainNav />
      </SiteHeader>
      <main id="main">
        <Hero />
        <HowItWorks />
        <WhatWeCheck />
        <SimulatorTeaser />
        <HonestNumbers />
        <Faq />
        <AboutSection />
      </main>
      <SiteFooter />
    </>
  );
}
