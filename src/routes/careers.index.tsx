import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/Careers";

export const Route = createFileRoute("/careers/")({
  head: () => ({
    meta: [
      { title: "Careers | MetaEdge Creatives" }, { name: "description", content: "Careers from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Careers from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Careers | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
