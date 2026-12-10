import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Products";

export const Route = createFileRoute("/products/")({
  head: () => ({
    meta: [
      { title: "Templates & Products | MetaEdge Creatives" }, { property: "og:description", content: "Templates & Products from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { name: "description", content: "Premium website templates by MetaEdge Creatives, ready to launch." },
      { property: "og:title", content: "Templates & Products | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
