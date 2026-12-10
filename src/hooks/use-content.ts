import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { BlogPost, Career, Faq } from "@/shared/schema";

type CareerRow = { id: string; title: string; slug: string; type: string; location: string; description: string; responsibilities: string[] | null; requirements: string[] | null; published: boolean; created_at: string };
type PostRow = { id: string; title: string; slug: string; excerpt: string; content: string; cover_image: string | null; tags: string[] | null; published: boolean; published_at: string | null; created_at: string };

const toCareer = (r: CareerRow): Career => ({ ...r, createdAt: r.created_at });
const toPost = (r: PostRow): BlogPost => ({ ...r, coverImage: r.cover_image, publishedAt: r.published_at, createdAt: r.created_at });

export function useCareers() {
  return useQuery({
    queryKey: ["careers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("careers").select("*").eq("published", true).order("created_at", { ascending: false });
      if (error) throw error;
      return (data as CareerRow[]).map(toCareer);
    },
  });
}

export function useCareer(slug?: string) {
  return useQuery({
    queryKey: ["careers", slug], enabled: !!slug,
    queryFn: async () => {
      const { data } = await supabase.from("careers").select("*").eq("slug", slug!).eq("published", true).maybeSingle();
      return data ? toCareer(data as CareerRow) : null;
    },
  });
}

export function useBlogPosts() {
  return useQuery({
    queryKey: ["blog_posts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_posts").select("*").eq("published", true).order("published_at", { ascending: false });
      if (error) throw error;
      return (data as PostRow[]).map(toPost);
    },
  });
}

export function useBlogPost(slug?: string) {
  return useQuery({
    queryKey: ["blog_posts", slug], enabled: !!slug,
    queryFn: async () => {
      if (!slug) return null;
      const { data, error } = await supabase.from("blog_posts").select("*").eq("slug", slug).eq("published", true).maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Post not found");
      return toPost(data as PostRow);
    },
  });
}

export function useFaqs() {
  return useQuery({
    queryKey: ["faqs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("faqs").select("*").eq("is_active", true).order("display_order");
      if (error) throw error;
      return (data ?? []).map((r): Faq => ({ id: r.id, question: r.question, answer: r.answer, displayOrder: r.display_order, isActive: r.is_active, createdAt: r.created_at }));
    },
  });
}
