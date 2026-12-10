import { useMemo } from "react";
import { useProjects } from "./use-projects";
import { useProducts } from "./use-products";
import { useBlogPosts, useCareers } from "./use-content";
import { sitePages } from "@/lib/website-config";
import { platforms } from "@/data/platforms";
export function usePageCatalog() {
  const projects = useProjects();
  const products = useProducts();
  const blogs = useBlogPosts();
  const careers = useCareers();
  return useMemo(
    () =>
      [
        ...sitePages.map(([title, path]) => ({ title, path, kind: "Website" })),
        ...platforms.map((p) => ({
          title: p.name,
          path: `/platforms/${p.slug}`,
          kind: "Platform",
        })),
        ...projects.projects.map((p) => ({
          title: p.title,
          path: `/portfolio/${p.slug}`,
          kind: "Portfolio",
        })),
        ...(products.data ?? []).map((p) => ({
          title: p.name,
          path: `/products/${p.slug}`,
          kind: "Product",
        })),
        ...(blogs.data ?? []).map((p) => ({
          title: p.title,
          path: `/blog/${p.slug}`,
          kind: "Article",
        })),
        ...(careers.data ?? []).map((p) => ({
          title: p.title,
          path: `/careers/${p.slug}`,
          kind: "Career",
        })),
      ].filter((p, i, all) => all.findIndex((v) => v.path === p.path) === i),
    [projects.projects, products.data, blogs.data, careers.data],
  );
}
