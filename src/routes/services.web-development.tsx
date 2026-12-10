import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/services/WebDevelopment";

export const Route = createFileRoute("/services/web-development")({
  head: () => ({
    meta: [
      { title: "Web Development | MetaEdge Creatives" }, { name: "description", content: "Web Development from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Web Development from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Web Development | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
