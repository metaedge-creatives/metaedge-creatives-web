import { createFileRoute, redirect } from "@tanstack/react-router";
import { CRM_CLIENT_PORTAL_URL } from "@/lib/crm-links";
import Page from "@/pages/account/AuthForm";

export const Route = createFileRoute("/client/login")({
  // Client accounts live in the CRM; old links forward there.
  beforeLoad: () => {
    throw redirect({ href: CRM_CLIENT_PORTAL_URL });
  },
  head: () => ({ meta: [{ title: "Sign In | MetaEdge Creatives" }, { name: "description", content: "Sign In from MetaEdge Creatives: discover details, resources and information." }, { property: "og:title", content: "Sign In | MetaEdge Creatives" }, { property: "og:description", content: "Sign In from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: () => <Page mode="login" />,
});
