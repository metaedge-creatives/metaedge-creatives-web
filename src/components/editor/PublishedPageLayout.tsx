import { useEffect, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useWebsiteConfig } from "@/hooks/use-website-config";
import { BlockList } from "@/components/builder/BlockView";
export default function PublishedPageLayout({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { data } = useWebsiteConfig();
  const layout = data?.pageLayouts[path];
  useEffect(() => {
    if (!layout) return;
    document.title = layout.settings.seoTitle || `${layout.title} | MetaEdge Creatives`;
    for (const key of ["description", "og:description"]) {
      const el = document.querySelector(
        `meta[${key === "description" ? "name" : "property"}="${key}"]`,
      );
      if (el && layout.settings.seoDescription)
        el.setAttribute("content", layout.settings.seoDescription);
    }
  }, [layout]);
  if (!layout) return <>{children}</>;
  return (
    <div className="pt-24 pb-16">
      <BlockList blocks={layout.blocks} settings={layout.settings} />
    </div>
  );
}
