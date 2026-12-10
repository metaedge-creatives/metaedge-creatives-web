import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/services/CustomCRM";

export const Route = createFileRoute("/services/custom-crm")({
  head: () => ({
    meta: [
      { title: "Custom CRM | MetaEdge Creatives" }, { name: "description", content: "Custom CRM from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Custom CRM from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Custom CRM | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
