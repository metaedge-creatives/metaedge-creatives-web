import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/BlogPost";

export const Route = createFileRoute("/blog/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replace(/-/g, " ")} | MetaEdge Creatives` }, { name: "description", content: "Explore MetaEdge Creatives articles on technology, design and digital growth." }, { property: "og:description", content: "Explore MetaEdge Creatives articles on technology, design and digital growth." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: `${params.slug.replace(/-/g, " ")} | MetaEdge Creatives` },
    ],
  }),
  component: Page,
});
