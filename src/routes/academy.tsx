import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Academy";

export const Route = createFileRoute("/academy")({
  head: () => ({
    meta: [
      { title: "Academy | MetaEdge Creatives" }, { name: "description", content: "Explore learning opportunities and contact MetaEdge Creatives Academy for enrollment." }, { property: "og:description", content: "Explore learning opportunities and contact MetaEdge Creatives Academy for enrollment." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Academy | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
