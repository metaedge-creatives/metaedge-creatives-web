import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/WorkspacePolicy";

export const Route = createFileRoute("/workspace-policy")({
  head: () => ({
    meta: [
      { title: "Workspace Policy | MetaEdge Creatives" }, { name: "description", content: "Workspace Policy from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Workspace Policy from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Workspace Policy | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
