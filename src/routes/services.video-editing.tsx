import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/services/VideoEditing";

export const Route = createFileRoute("/services/video-editing")({
  head: () => ({
    meta: [
      { title: "Video Editing | MetaEdge Creatives" }, { name: "description", content: "Video Editing from MetaEdge Creatives: discover details, resources and information." }, { property: "og:description", content: "Video Editing from MetaEdge Creatives: discover details, resources and information." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Video Editing | MetaEdge Creatives" },
    ],
  }),
  component: Page,
});
