import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/BuilderPage";

export const Route = createFileRoute("/p/$slug")({
  head: ({ params }) => ({ meta: [{ title: "MetaEdge Creatives" }, { name: "description", content: "MetaEdge Creatives from MetaEdge Creatives: discover details, resources and information." }, { property: "og:title", content: "MetaEdge Creatives" }, { property: "og:description", content: "MetaEdge Creatives from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: BuilderRoute,
});

function BuilderRoute() {
  const { slug } = Route.useParams();
  return <Page slug={slug} />;
}
