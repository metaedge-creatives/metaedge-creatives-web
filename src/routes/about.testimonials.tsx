import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Testimonials";

export const Route = createFileRoute("/about/testimonials")({
  head: () => ({
    meta: [
      { title: "Testimonials | MetaEdge Creatives" }, { name: "description", content: "Testimonials from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Testimonials from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Testimonials | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
