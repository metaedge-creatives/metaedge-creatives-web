import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/services/GraphicDesign";

export const Route = createFileRoute("/services/graphic-design")({
  head: () => ({
    meta: [
      { title: "Graphic Design | MetaEdge Creatives" }, { name: "description", content: "Graphic Design from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Graphic Design from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Graphic Design | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
