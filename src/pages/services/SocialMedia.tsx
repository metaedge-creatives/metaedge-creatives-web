import { Share2, Users, Calendar, Sparkles, TrendingUp, MessageCircle } from "lucide-react";
import serviceTechBg from "@/assets/bg-digital-marketing.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function SocialMediaPage() {
  usePageMeta("services/social-media");
  return (
    <InnovativeServicePage
      badge="Social Growth Studio"
      badgeIcon={Share2}
      titlePrefix="Magnetic"
      titleHighlight="Social Media"
      subtitle="Build a loyal community and turn followers into customers. We handle content strategy, short-form reels, visual feeds, community management, and growth analytics."
      ctaLabel="Elevate Your Social Presence"
      ctaTestId="button-start-project"
      bgImage={serviceTechBg}
      metrics={[
        { value: "4x", label: "Engagement Lift", description: "Avg. reach & saves" },
        { value: "30+", label: "Monthly Assets", description: "Reels, carousels & stories" },
        { value: "5+", label: "Platforms Managed", description: "IG, TikTok, LinkedIn & more" },
        { value: "100%", label: "On-Brand Voice", description: "Consistent visual identity" },
      ]}
      sectionHeading="Social Media Capabilities"
      sectionSubheading="From viral short-form video hooks to daily community engagement that builds trust."
      features={[
        { icon: Sparkles, title: "Content Strategy & Pillars", description: "Tailored brand voice, content calendars, and trend-aware formats designed for each platform's algorithm.", outcome: "Never wonder what to post — every piece has a clear goal." },
        { icon: Calendar, title: "Full-Service Production & Scheduling", description: "Scroll-stopping Reels, TikToks, carousels, and stories designed, scripted, and published on schedule.", outcome: "Consistent daily presence without draining your team's time." },
        { icon: MessageCircle, title: "Community & DM Management", description: "Active comment replies, DM engagement, and lead handoff so warm prospects never go cold.", outcome: "Stronger audience loyalty and more inbound inquiries." },
        { icon: Users, title: "Influencer & Creator Collabs", description: "Creator sourcing, brief management, and UGC campaigns that amplify social proof.", outcome: "Authentic third-party trust that accelerates conversions." },
        { icon: TrendingUp, title: "Growth Analytics & Iteration", description: "Monthly deep dives into watch time, saves, follower velocity, and profile-to-site conversions.", outcome: "Double down on winning formats every single month." },
      ]}
      includedTitle="Configure Your Social Media Scope"
      includedServices={[
        "Social Media Strategy & Monthly Content Calendar",
        "Short-Form Video (Reels, TikTok & YouTube Shorts)",
        "Branded Carousels, Graphics & Story Templates",
        "Copywriting, Hooks & Hashtag Optimization",
        "Daily Publishing & Cross-Platform Scheduling",
        "Community Management & DM Lead Routing",
        "Creator & UGC Campaign Coordination",
        "Monthly Growth & Engagement Analytics",
      ]}
      platforms={["Instagram", "TikTok", "LinkedIn", "Facebook", "YouTube", "X"]}
      relatedServices={[
        { title: "Video Editing", href: "/services/video-editing", tag: "Short-Form Video" },
        { title: "Graphic Design", href: "/services/graphic-design", tag: "Visual Branding" },
        { title: "Digital Marketing", href: "/services/digital-marketing", tag: "Paid Social" },
      ]}
    />
  );
}
