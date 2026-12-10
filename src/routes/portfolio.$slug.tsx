import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/PortfolioProject";

export const Route = createFileRoute("/portfolio/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replace(/-/g, " ")} | MetaEdge Creatives` }, { name: "description", content: "Portfolio Project from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Portfolio Project from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: `${params.slug.replace(/-/g, " ")} | MetaEdge Creatives` },
    ],
  }),
  component: Page,
});
