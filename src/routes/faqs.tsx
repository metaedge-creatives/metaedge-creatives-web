import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/FAQs";

export const Route = createFileRoute("/faqs")({
  head: () => ({
    meta: [
      { title: "FAQs | MetaEdge Creatives" }, { name: "description", content: "Answers to common questions about working with MetaEdge Creatives." }, { property: "og:description", content: "Answers to common questions about working with MetaEdge Creatives." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "FAQs | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
