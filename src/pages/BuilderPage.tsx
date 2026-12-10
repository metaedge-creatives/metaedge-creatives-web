import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BlockList } from "@/components/builder/BlockView";
import type { Block, PageSettings } from "@/lib/builder-blocks";
import NotFound from "./not-found";

export default function BuilderPage({ slug }: { slug: string }) {
  const q = useQuery({
    queryKey: ["builder_page", slug],
    queryFn: async () => (await supabase.from("builder_pages").select("title, blocks, settings").eq("slug", slug).maybeSingle()).data,
  });
  const settings = (q.data?.settings ?? {}) as PageSettings;
  useEffect(() => {
    if (!q.data) return;
    document.title = settings.seoTitle || `${q.data.title} | MetaEdge Creatives`;
    if (settings.seoDescription) {
      let m = document.querySelector('meta[name="description"]');
      if (!m) { m = document.createElement("meta"); m.setAttribute("name", "description"); document.head.appendChild(m); }
      m.setAttribute("content", settings.seoDescription);
    }
  }, [q.data, settings.seoTitle, settings.seoDescription]);
  if (q.isLoading) return <main className="min-h-screen pt-32" />;
  if (!q.data) return <NotFound />;
  return (
    <main className={`pt-28 pb-20 ${settings.contentWidth === "full" ? "" : "mx-auto px-4"}`} style={settings.contentWidth === "full" ? undefined : { maxWidth: Number(settings.maxWidth || 1200) + 32 }}>
      <BlockList blocks={(q.data.blocks as unknown as Block[]) ?? []} settings={settings} />
    </main>
  );
}
