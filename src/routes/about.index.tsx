import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/About";

export const Route = createFileRoute("/about/")({
  head: () => ({
    meta: [
      { title: "About Us | MetaEdge Creatives" }, { name: "description", content: "Meet MetaEdge Creatives and discover our approach to digital design and development." }, { property: "og:description", content: "Meet MetaEdge Creatives and discover our approach to digital design and development." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "About Us | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
