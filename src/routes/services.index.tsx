import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Services";

export const Route = createFileRoute("/services/")({
  head: () => ({
    meta: [
      { title: "Services | MetaEdge Creatives" }, { name: "description", content: "Explore web development, automation, marketing and creative services from MetaEdge Creatives." }, { property: "og:description", content: "Explore web development, automation, marketing and creative services from MetaEdge Creatives." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Services | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
