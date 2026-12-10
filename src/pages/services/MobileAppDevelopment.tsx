import { Smartphone, Layers, Zap, Shield, Cloud, Bell } from "lucide-react";
import serviceTechBg from "@/assets/bg-mobile-app.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function MobileAppDevelopmentPage() {
  usePageMeta("services/mobile-app-development");
  return (
    <InnovativeServicePage
      badge="iOS & Android"
      badgeIcon={Smartphone}
      titlePrefix="Engaging"
      titleHighlight="Mobile Apps"
      subtitle="We design and engineer native and cross-platform mobile applications for iOS and Android that feel effortless, load instantly, and keep users coming back."
      ctaLabel="Start Your App Project"
      ctaTestId="button-start-project"
      bgImage={serviceTechBg}
      metrics={[
        { value: "4.8★", label: "Avg. Store Rating", description: "Polished UX & stability" },
        { value: "60fps", label: "Fluid Motion", description: "Native-grade performance" },
        { value: "2x", label: "Faster Launch", description: "Cross-platform efficiency" },
        { value: "100%", label: "Store Approved", description: "App Store & Play Store" },
      ]}
      sectionHeading="Mobile App Capabilities"
      sectionSubheading="Built for speed, retention, and seamless real-time sync across every device."
      features={[
        { icon: Smartphone, title: "Native & Cross-Platform Apps", description: "Seamless iOS and Android apps built with React Native, Flutter, Swift, or Kotlin.", outcome: "Ship to both stores faster without sacrificing native polish." },
        { icon: Layers, title: "Intuitive Mobile UI/UX", description: "Human-centered interfaces designed for thumb-friendly navigation and high daily retention.", outcome: "Lower drop-off and higher 30-day active user retention." },
        { icon: Cloud, title: "Cloud & Offline Sync", description: "Real-time cloud backends with offline-first support so your app works smoothly anywhere.", outcome: "Reliable experience even on weak cellular connections." },
        { icon: Bell, title: "Push & Engagement Loops", description: "Smart notifications, deep linking, and in-app messaging that bring users back.", outcome: "Measurable lift in repeat sessions and customer LTV." },
        { icon: Shield, title: "Biometric Auth & Security", description: "Face ID / Touch ID, encrypted storage, and secure in-app subscription billing.", outcome: "Enterprise-grade data protection and store compliance." },
        { icon: Zap, title: "App Store Launch & ASO", description: "Complete App Store and Google Play submission, review handling, and analytics setup.", outcome: "Smooth approval and stronger organic store discovery." },
      ]}
      includedTitle="Configure Your Mobile App Scope"
      includedServices={[
        "iOS & Android Native App Development",
        "React Native & Flutter Cross-Platform Apps",
        "Mobile UI/UX Prototyping & Design",
        "API & Cloud Backend Development",
        "In-App Purchases & Subscription Billing",
        "Real-Time Chat, Maps & Push Notifications",
        "App Store & Play Store Publishing",
        "Post-Launch Maintenance & Feature Updates",
      ]}
      platforms={["React Native", "Flutter", "Swift", "Kotlin", "Firebase", "Node.js", "iOS", "Android"]}
      relatedServices={[
        { title: "UI/UX Design", href: "/services/ui-ux-design", tag: "Product Design" },
        { title: "Web Development", href: "/services/web-development", tag: "Web Development" },
        { title: "Custom CRM", href: "/services/custom-crm", tag: "Operations" },
      ]}
    />
  );
}
