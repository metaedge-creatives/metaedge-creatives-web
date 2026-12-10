import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/account/ClientDashboard";

export const Route = createFileRoute("/client/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard | MetaEdge Creatives" }, { name: "description", content: "Dashboard from MetaEdge Creatives: discover details, resources and information." }, { property: "og:title", content: "Dashboard | MetaEdge Creatives" }, { property: "og:description", content: "Dashboard from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: () => <Page />,
});
