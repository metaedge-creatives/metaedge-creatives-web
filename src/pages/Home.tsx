import Hero from "@/components/Hero";
import CompanyLogos from "@/components/CompanyLogos";
import ProcessSection from "@/components/ProcessSection";
import FeaturedWork from "@/components/FeaturedWork";
import Services from "@/components/Services";
import HomeTestimonials from "@/components/HomeTestimonials";
import CTA from "@/components/CTA";
import Stats from "@/components/Stats";
import TechStack from "@/components/TechStack";
import WhyMetaEdge from "@/components/WhyMetaEdge";
import { usePageMeta } from "@/hooks/use-page-meta";

// Sections render on the server so the page shows its content straight away;
// lazy-loading them left large blank areas while the visitor waited.
export default function Home() {
  usePageMeta("home");
  return (
    <div className="relative">
      <main className="relative z-[1]">
        <Hero />
        <CompanyLogos />
        <ProcessSection />
        <Services />
        <Stats />
        <WhyMetaEdge />
        <FeaturedWork />
        <TechStack />
        <HomeTestimonials />
        <CTA />
      </main>
    </div>
  );
}
