import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { projects as staticProjects, type Project } from "@/data/portfolio";

export type ExtraProject = Project & { imageUrl?: string; gallery?: string[]; liveUrl?: string; client?: string; challenge?: string; solution?: string; results?: string };

type Row = {
  slug: string; title: string; category: string; summary: string; overview: string; features: string[]; technologies: string[];
  client: string | null; industry: string | null; duration: string | null; year: string | null; image_url: string | null;
  gallery: string[]; live_url: string | null; challenge: string; solution: string; results: string;
};

export function rowToProject(r: Row): ExtraProject {
  const highlights = [
    r.client && { label: "Client", value: r.client },
    r.industry && { label: "Industry", value: r.industry },
    r.duration && { label: "Duration", value: r.duration },
    r.year && { label: "Year", value: r.year },
  ].filter(Boolean) as { label: string; value: string }[];
  return {
    slug: r.slug, title: r.title, category: r.category, summary: r.summary, overview: r.overview,
    features: r.features, techStack: r.technologies, highlights,
    deliverables: [r.challenge && `Challenge: ${r.challenge}`, r.solution && `Solution: ${r.solution}`, r.results && `Results: ${r.results}`].filter(Boolean) as string[],
    imageUrl: r.image_url ?? undefined, gallery: r.gallery, liveUrl: r.live_url ?? undefined, client: r.client ?? undefined,
  };
}

/** Built-in portfolio plus projects added in the admin portal (newest first). */
export function useProjects() {
  const q = useQuery({
    queryKey: ["portfolio_projects"],
    queryFn: async () => {
      const { data, error } = await supabase.from("portfolio_projects").select("*").eq("published", true).order("created_at", { ascending: false });
      if (error) throw error;
      return (data as Row[]).map(rowToProject);
    },
    staleTime: 60_000,
  });
  const added = q.data ?? [];
  const projects = useMemo(
    () => [...added, ...staticProjects.filter((p) => !added.some((a) => a.slug === p.slug))] as ExtraProject[],
    [added]
  );
  return { projects, isLoading: q.isLoading };
}
