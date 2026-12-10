import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Blog";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Blog | MetaEdge Creatives" }, { name: "description", content: "Explore MetaEdge Creatives articles on technology, design and digital growth." }, { property: "og:description", content: "Explore MetaEdge Creatives articles on technology, design and digital growth." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Blog | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
