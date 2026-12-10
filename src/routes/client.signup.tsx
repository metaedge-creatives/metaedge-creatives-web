import { createFileRoute, redirect } from "@tanstack/react-router";
import { CRM_CLIENT_PORTAL_URL } from "@/lib/crm-links";
import Page from "@/pages/account/AuthForm";

export const Route = createFileRoute("/client/signup")({
  // Client accounts live in the CRM; old links forward there.
  beforeLoad: () => {
    throw redirect({ href: CRM_CLIENT_PORTAL_URL });
  },
  head: () => ({ meta: [{ title: "Sign Up | MetaEdge Creatives" }, { name: "description", content: "Sign Up from MetaEdge Creatives: discover details, resources and information." }, { property: "og:title", content: "Sign Up | MetaEdge Creatives" }, { property: "og:description", content: "Sign Up from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: () => <Page mode="signup" />,
});
