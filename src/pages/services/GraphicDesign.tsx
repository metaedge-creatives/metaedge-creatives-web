import { Palette, Sparkles, Layers, PenTool, Image, Package } from "lucide-react";
import serviceTechBg from "@/assets/bg-graphic-design.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function GraphicDesignPage() {
  usePageMeta("services/graphic-design");
  return (
    <InnovativeServicePage
      badge="Brand & Visual Identity"
      badgeIcon={Palette}
      titlePrefix="Unforgettable"
      titleHighlight="Graphic Design"
      subtitle="Stand out in crowded markets with bold brand identities, high-converting ad creatives, pitch decks, and packaging crafted to make your business look unmistakable."
      ctaLabel="Start Your Design Project"
      ctaTestId="button-start-project"
      bgImage={serviceTechBg}
      metrics={[
        { value: "300+", label: "Brands Styled", description: "Logos, kits & collateral" },
        { value: "48h", label: "Fast First Drafts", description: "Rapid creative sprints" },
        { value: "100%", label: "Print & Digital", description: "Vector & source files" },
        { value: "∞", label: "Brand Consistency", description: "Complete style guides" },
      ]}
      sectionHeading="Creative Design Capabilities"
      sectionSubheading="Cohesive visual storytelling across every digital and physical touchpoint."
      features={[
        { icon: PenTool, title: "Logo & Brand Identity Systems", description: "Distinctive logos, typography systems, color palettes, and comprehensive brand guidelines.", outcome: "Instant recognition and premium positioning in your niche." },
        { icon: Image, title: "High-Converting Ad & Social Creatives", description: "Scroll-stopping static and carousel creatives tailored for Meta, LinkedIn, and display campaigns.", outcome: "Higher click-through rates and lower ad fatigue." },
        { icon: Layers, title: "Pitch Decks & Marketing Collateral", description: "Investor decks, sales brochures, company profiles, and one-pagers that close deals.", outcome: "Walk into every meeting looking like the category leader." },
        { icon: Package, title: "Packaging & Print Design", description: "Retail-ready packaging, labels, merchandise, banners, and trade-show graphics.", outcome: "Shelf-ready designs that turn heads in the real world." },
        { icon: Sparkles, title: "Custom Illustrations & Icons", description: "Bespoke vector illustrations and icon sets that give your website and app a signature look.", outcome: "Zero generic stock imagery — 100% ownable visuals." },
      ]}
      includedTitle="Configure Your Graphic Design Scope"
      includedServices={[
        "Logo Design & Complete Brand Identity Kit",
        "Comprehensive Brand Guidelines Book",
        "Social Media Templates & Campaign Graphics",
        "Paid Ad Creatives (Meta, Google & LinkedIn)",
        "Investor Pitch Decks & Sales Presentations",
        "Packaging, Labels & Print Collateral",
        "Custom Vector Illustrations & Iconography",
        "Full Editable Source Files (AI, Figma, PSD, PDF)",
      ]}
      platforms={["Adobe Illustrator", "Adobe Photoshop", "Figma", "Canva", "InDesign"]}
      relatedServices={[
        { title: "UI/UX Design", href: "/services/ui-ux-design", tag: "Product Design" },
        { title: "Video Editing", href: "/services/video-editing", tag: "Motion & Video" },
        { title: "Social Media", href: "/services/social-media", tag: "Content Studio" },
      ]}
    />
  );
}
