import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Portfolio";

export const Route = createFileRoute("/portfolio/")({
  head: () => ({
    meta: [
      { title: "Portfolio | MetaEdge Creatives" }, { name: "description", content: "Portfolio from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Portfolio from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Portfolio | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
