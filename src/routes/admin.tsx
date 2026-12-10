import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/account/Admin";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Portal | MetaEdge Creatives" }, { name: "description", content: "Manage the MetaEdge Creatives website, content, conversations and visual Website editor." }, { property: "og:title", content: "MetaEdge Creatives Admin Portal" }, { property: "og:description", content: "Private website administration and visual editing workspace." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});
