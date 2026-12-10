import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/services/CRMAutomation";

export const Route = createFileRoute("/services/ai-automation")({
  head: () => ({
    meta: [
      { title: "AI Automations | MetaEdge Creatives" }, { name: "description", content: "AI Automations from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "AI Automations from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "AI Automations | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
