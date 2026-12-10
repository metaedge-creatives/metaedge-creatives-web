import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/account/ResetPassword";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset Password | MetaEdge Creatives" }, { name: "description", content: "Reset Password from MetaEdge Creatives: discover details, resources and information." }, { property: "og:title", content: "Reset Password | MetaEdge Creatives" }, { property: "og:description", content: "Reset Password from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: () => <Page />,
});
