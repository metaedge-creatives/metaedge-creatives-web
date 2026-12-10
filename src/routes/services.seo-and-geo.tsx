import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/services/SEO";

export const Route = createFileRoute("/services/seo-and-geo")({
  head: () => ({
    meta: [
      { title: "SEO & GEO | MetaEdge Creatives" }, { name: "description", content: "SEO & GEO from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "SEO & GEO from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "SEO & GEO | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
