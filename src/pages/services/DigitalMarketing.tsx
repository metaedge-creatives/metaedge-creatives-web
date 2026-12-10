import { Megaphone, Target, TrendingUp, BarChart3, Mail, MousePointerClick } from "lucide-react";
import serviceTechBg from "@/assets/bg-digital-marketing.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function DigitalMarketingPage() {
  usePageMeta("services/digital-marketing");
  return (
    <InnovativeServicePage
      badge="Performance Growth"
      badgeIcon={Megaphone}
      titlePrefix="Data-Driven"
      titleHighlight="Digital Marketing"
      subtitle="Turn ad spend into predictable revenue. We architect full-funnel Meta, Google, and multi-channel campaigns backed by sharp creative and real-time attribution."
      ctaLabel="Launch Your Growth Campaign"
      ctaTestId="button-start-project"
      bgImage={serviceTechBg}
      metrics={[
        { value: "4.2x", label: "Avg. ROAS", description: "Across paid campaigns" },
        { value: "62%", label: "Lower CPA", description: "Conversion-tuned funnels" },
        { value: "50M+", label: "Impressions", description: "Targeted reach delivered" },
        { value: "Weekly", label: "Live Reporting", description: "Transparent attribution" },
      ]}
      sectionHeading="Full-Funnel Growth Capabilities"
      sectionSubheading="Every channel aligned around pipeline, customer acquisition cost, and measurable ROI."
      features={[
        { icon: Target, title: "Paid Search & Google Ads", description: "High-intent Search, Shopping, and Performance Max campaigns engineered to capture ready-to-buy demand.", outcome: "Consistent qualified leads from day one of launch." },
        { icon: Megaphone, title: "Meta, TikTok & LinkedIn Ads", description: "Scroll-stopping paid social campaigns with rapid creative testing and audience segmentation.", outcome: "Scalable customer acquisition across social feeds." },
        { icon: MousePointerClick, title: "Conversion Funnels & CRO", description: "High-converting landing pages, A/B testing, and retargeting flows that squeeze more value from every click.", outcome: "Higher conversion rates without raising ad spend." },
        { icon: Mail, title: "Email & Lifecycle Marketing", description: "Automated welcome series, cart recovery, and retention flows in Klaviyo, Mailchimp, and HubSpot.", outcome: "Turn one-time buyers into repeat brand advocates." },
        { icon: BarChart3, title: "Analytics & Attribution", description: "GA4, server-side CAPI tracking, and custom executive dashboards so you know what drives revenue.", outcome: "Crystal-clear ROI on every marketing dollar." },
        { icon: TrendingUp, title: "Omnichannel Scaling", description: "Coordinated media buying and creative sprints that scale winning campaigns profitably.", outcome: "Predictable month-over-month revenue growth." },
      ]}
      includedTitle="Configure Your Marketing Scope"
      includedServices={[
        "Google Search, Display & Shopping Ads",
        "Meta (Facebook & Instagram) Paid Social",
        "TikTok & LinkedIn B2B Lead Generation",
        "Conversion Landing Page Design & A/B Testing",
        "Retargeting & Abandoned Cart Funnels",
        "Email & SMS Lifecycle Automation",
        "GA4, Tag Manager & Server-Side Tracking",
        "Weekly Performance Reviews & Creative Sprints",
      ]}
      platforms={["Google Ads", "Meta Ads", "TikTok", "LinkedIn", "Google Analytics", "HubSpot", "Mailchimp"]}
      relatedServices={[
        { title: "SEO & GEO", href: "/services/seo-and-geo", tag: "Organic Growth" },
        { title: "Social Media", href: "/services/social-media", tag: "Brand Reach" },
        { title: "Video Editing", href: "/services/video-editing", tag: "Ad Creative" },
      ]}
    />
  );
}
