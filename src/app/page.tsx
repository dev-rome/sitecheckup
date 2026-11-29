import { AboutSection } from "@/components/home/about-section";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works/how-it-works";
import { WhatWeCheck } from "@/components/home/what-we-check/what-we-check";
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
        <AboutSection />
      </main>
      <SiteFooter />
    </>
  );
}
