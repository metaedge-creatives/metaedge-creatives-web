import { Video, Film, Sparkles, Wand2, Volume2, Clapperboard } from "lucide-react";
import serviceTechBg from "@/assets/bg-video-editing.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function VideoEditingPage() {
  usePageMeta("services/video-editing");
  return (
    <InnovativeServicePage
      badge="Post-Production & Motion"
      badgeIcon={Video}
      titlePrefix="Cinematic"
      titleHighlight="Video Editing"
      subtitle="Transform raw footage into high-retention stories. From punchy short-form Reels and TikToks to polished YouTube documentaries, commercials, and motion graphics."
      ctaLabel="Start Your Video Project"
      ctaTestId="button-start-project"
      bgImage={serviceTechBg}
      metrics={[
        { value: "3x", label: "Watch Time", description: "Retention-focused pacing" },
        { value: "4K", label: "Cinema Output", description: "Color-graded & mastered" },
        { value: "48h", label: "Turnaround", description: "Fast post-production" },
        { value: "100%", label: "Platform Ready", description: "9:16, 16:9 & 1:1 exports" },
      ]}
      sectionHeading="Video & Motion Capabilities"
      sectionSubheading="Engineered to hook viewers in the first 3 seconds and hold attention to the final CTA."
      features={[
        { icon: Clapperboard, title: "Short-Form Reels, TikToks & Shorts", description: "Fast-paced vertical edits with dynamic captions, hooks, B-roll, and sound design built for virality.", outcome: "Higher completion rates and organic reach." },
        { icon: Film, title: "YouTube & Long-Form Production", description: "Narrative pacing, chapter graphics, color grading, and retention-driven storytelling for creators and brands.", outcome: "Longer average view duration and faster subscriber growth." },
        { icon: Sparkles, title: "Motion Graphics & Explainers", description: "Custom 2D/3D animations, kinetic typography, UI product demos, and logo reveals.", outcome: "Explain complex products clearly in under 60 seconds." },
        { icon: Wand2, title: "Commercials & Ad Creatives", description: "Direct-response video ads with multiple hook variations for paid social testing.", outcome: "Stronger ROAS and scalable winning ad creatives." },
        { icon: Volume2, title: "Color Grading & Sound Design", description: "Cinema-grade color correction, crisp dialogue mixing, licensed music, and custom SFX.", outcome: "Broadcast-level polish on every frame." },
      ]}
      includedTitle="Configure Your Video Editing Scope"
      includedServices={[
        "Short-Form Video Editing (Reels, TikTok & Shorts)",
        "YouTube Long-Form & Podcast Video Editing",
        "Direct-Response Video Ads & Hook Variations",
        "Motion Graphics, Kinetic Captions & Logo Stings",
        "Product Demo & SaaS Explainer Videos",
        "Professional Color Grading & Audio Mastering",
        "High-CTR Custom Thumbnail Design",
        "Multi-Aspect Exports (9:16, 16:9, 1:1)",
      ]}
      platforms={["Premiere Pro", "After Effects", "DaVinci Resolve", "CapCut", "YouTube", "TikTok"]}
      relatedServices={[
        { title: "Social Media", href: "/services/social-media", tag: "Distribution" },
        { title: "Graphic Design", href: "/services/graphic-design", tag: "Thumbnails & Brand" },
        { title: "Digital Marketing", href: "/services/digital-marketing", tag: "Paid Ads" },
      ]}
    />
  );
}
