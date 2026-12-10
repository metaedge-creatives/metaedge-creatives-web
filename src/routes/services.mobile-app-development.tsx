import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/services/MobileAppDevelopment";

export const Route = createFileRoute("/services/mobile-app-development")({
  head: () => ({
    meta: [
      { title: "Mobile App Development | MetaEdge Creatives" }, { name: "description", content: "Mobile App Development from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Mobile App Development from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Mobile App Development | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
