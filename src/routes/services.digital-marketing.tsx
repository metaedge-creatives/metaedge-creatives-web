import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/services/DigitalMarketing";

export const Route = createFileRoute("/services/digital-marketing")({
  head: () => ({
    meta: [
      { title: "Digital Marketing | MetaEdge Creatives" }, { name: "description", content: "Digital Marketing from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Digital Marketing from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Digital Marketing | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
