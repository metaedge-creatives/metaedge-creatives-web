import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/TermsOfService";

export const Route = createFileRoute("/terms-of-service")({
  head: () => ({
    meta: [
      { title: "Terms of Service | MetaEdge Creatives" }, { name: "description", content: "Terms of Service from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Terms of Service from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Terms of Service | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
