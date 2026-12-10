import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/services/LLCServices";

export const Route = createFileRoute("/services/llc-services")({
  head: () => ({
    meta: [
      { title: "LLC Services | MetaEdge Creatives" },
      { name: "description", content: "Fast, reliable US LLC formation, EIN registration, registered agent support, and compliance filings for founders worldwide." },
      { property: "og:title", content: "LLC Services | MetaEdge Creatives" },
      { property: "og:description", content: "Fast, reliable US LLC formation, EIN registration, registered agent support, and compliance filings for founders worldwide." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});