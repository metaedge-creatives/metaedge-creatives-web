import { createFileRoute } from "@tanstack/react-router";
import Home from "@/pages/Home";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MetaEdge Creatives - Innovate, Create, Elevate" },
      { property: "og:title", content: "MetaEdge Creatives - Innovate, Create, Elevate" },
      { property: "og:description", content: "Digital agency for web development, custom CRM, AI automation and creative services." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "description", content: "MetaEdge Creatives is a full-service digital agency offering Web Development, Custom CRM, AI Automations, SEO, Digital Marketing, Graphic Design and Video Editing." },
    ],
  }),
  component: Home,
});
