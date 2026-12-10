import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Contact";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us | MetaEdge Creatives" }, { name: "description", content: "Contact MetaEdge Creatives to discuss your next digital project." }, { property: "og:description", content: "Contact MetaEdge Creatives to discuss your next digital project." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Contact Us | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
