import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/services/UIUXDesign";

export const Route = createFileRoute("/services/ui-ux-design")({
  head: () => ({
    meta: [
      { title: "UI/UX Design | MetaEdge Creatives" },
      { name: "description", content: "User-centered UI/UX design, interactive prototypes, design systems, and conversion-focused interfaces for web and mobile products." },
      { property: "og:title", content: "UI/UX Design | MetaEdge Creatives" },
      { property: "og:description", content: "User-centered UI/UX design, interactive prototypes, design systems, and conversion-focused interfaces for web and mobile products." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});