import { Search, Globe, Sparkles, FileText, Link2, BarChart3 } from "lucide-react";
import serviceTechBg from "@/assets/bg-seo-geo.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function SEOPage() {
  usePageMeta("services/seo-and-geo");
  return (
    <InnovativeServicePage
      badge="SEO & Generative Engine Optimization"
      badgeIcon={Search}
      titlePrefix="Dominate Search with"
      titleHighlight="SEO & GEO"
      subtitle="Rank #1 on Google and get cited by ChatGPT, Perplexity, and AI Overviews. We combine technical SEO, authority content, and Generative Engine Optimization (GEO)."
      ctaLabel="Grow Your Organic Traffic"
      ctaTestId="button-start-project"
      bgImage={serviceTechBg}
      metrics={[
        { value: "3.8x", label: "Organic Traffic", description: "Avg. 6-month growth" },
        { value: "Top 3", label: "Target Rankings", description: "High-intent keywords" },
        { value: "AI-Ready", label: "GEO Citations", description: "ChatGPT & AI Overviews" },
        { value: "100%", label: "White-Hat", description: "Sustainable authority" },
      ]}
      sectionHeading="Next-Gen Search & AI Visibility"
      sectionSubheading="Built for both traditional search engines and modern AI answer engines."
      features={[
        { icon: Sparkles, title: "Generative Engine Optimization (GEO)", description: "Structured data, entity authority, and citation-ready content engineered to appear in ChatGPT, Perplexity, and Google AI Overviews.", outcome: "Capture buyers asking AI assistants for recommendations." },
        { icon: Search, title: "Technical SEO Architecture", description: "Core Web Vitals, crawlability, schema markup, site speed, and indexation fixes that unlock rankings.", outcome: "A fast, clean foundation search engines love to crawl." },
        { icon: FileText, title: "High-Intent Content Strategy", description: "Topic clusters, bottom-of-funnel landing pages, and editorial guides that convert organic readers into leads.", outcome: "Compounding traffic that brings qualified buyers daily." },
        { icon: Globe, title: "Local SEO & Google Business", description: "Dominate local map packs, citations, and regional search results for multi-location or service businesses.", outcome: "More calls, directions, and bookings from nearby customers." },
        { icon: Link2, title: "Authority Link Building", description: "Digital PR and white-hat editorial backlinks that strengthen domain rating and competitive trust.", outcome: "Outrank entrenched competitors on lucrative terms." },
        { icon: BarChart3, title: "Rank & Revenue Tracking", description: "Transparent dashboards connecting keyword positions, AI citations, organic traffic, and conversions.", outcome: "Clear visibility into compounding organic ROI." },
      ]}
      includedTitle="Configure Your SEO & GEO Scope"
      includedServices={[
        "Comprehensive Technical SEO Audit & Fixes",
        "Generative Engine Optimization (AI Search & Citations)",
        "Keyword & Competitor Gap Intelligence",
        "On-Page Optimization & Schema Markup",
        "High-Converting SEO Content Production",
        "Local SEO & Google Business Profile Growth",
        "White-Hat Digital PR & Backlink Acquisition",
        "Monthly Ranking, Traffic & AI Visibility Reports",
      ]}
      platforms={["Google Analytics", "SEMrush", "Ahrefs", "WordPress", "Shopify", "Next.js"]}
      relatedServices={[
        { title: "Digital Marketing", href: "/services/digital-marketing", tag: "Paid Growth" },
        { title: "Web Development", href: "/services/web-development", tag: "Core Web Vitals" },
        { title: "Social Media", href: "/services/social-media", tag: "Content Distribution" },
      ]}
    />
  );
}
