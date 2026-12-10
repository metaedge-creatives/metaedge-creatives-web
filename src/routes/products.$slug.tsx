import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/ProductDetail";

export const Route = createFileRoute("/products/$slug")({
  head: ({ params }) => ({ meta: [{ title: `${params.slug.replace(/-/g, " ")} | MetaEdge Creatives` }, { name: "description", content: "Template from MetaEdge Creatives: discover details, resources and information." }, { property: "og:title", content: `${params.slug.replace(/-/g, " ")} | MetaEdge Creatives` }, { property: "og:description", content: "Template from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: ProductRoute,
});

function ProductRoute() {
  const { slug } = Route.useParams();
  return <Page slug={slug} />;
}
