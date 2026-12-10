import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/PrivacyPolicy";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | MetaEdge Creatives" }, { name: "description", content: "Privacy Policy from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Privacy Policy from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Privacy Policy | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
