import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/wouter-compat";
import { useBlogPosts } from "@/hooks/use-content";
import { usePageMeta } from "@/hooks/use-page-meta";
import GlossyHero from "@/components/GlossyHero";
import { articleCover, articleStats } from "@/lib/article-utils";

export default function BlogPage() {
  usePageMeta("blog");
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("All");
  const { data: posts = [], isLoading, error } = useBlogPosts();
  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) for (const t of p.tags ?? []) { const k = t.trim(); if (k) counts.set(k, (counts.get(k) ?? 0) + 1); }
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t);
    return ["All", ...top];
  }, [posts]);
  const shown = useMemo(
    () =>
      posts.filter(
        (p) =>
          (tag === "All" || p.tags?.some((t) => t.trim() === tag)) &&
          `${p.title} ${p.excerpt} ${(p.tags ?? []).join(" ")}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [posts, query, tag],
  );
  return (
    <div className="relative overflow-x-clip pt-16 sm:pt-24">
      <GlossyHero
        eyebrow="Ideas from our studio"
        icon={<BookOpen className="h-4 w-4 text-primary" />}
        title="The MetaEdge Creatives"
        accent="Journal"
        testId="heading-blog"
        subtitle="Perspectives on design, technology, and building a better digital business."
      >
        <label data-no-gloss className="flex w-full max-w-lg items-center gap-3 rounded-full border border-white/20 bg-white/10 px-5 backdrop-blur-md transition-colors focus-within:border-primary/70 focus-within:bg-white/15">
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search the journal"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-white placeholder:text-white/55 outline-hidden"
          />
        </label>
      </GlossyHero>
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="glossy-surface mb-10 inline-flex flex-wrap gap-2 rounded-full p-1.5" aria-label="Article topics">
          {tags.map((t) => (
            <Button
              key={t}
              variant={tag === t ? "default" : "ghost"}
              className={`rounded-full ${tag === t ? "glossy-cta text-primary-foreground" : ""}`}
              onClick={() => setTag(t)}
              aria-pressed={tag === t}
            >
              {t}
            </Button>
          ))}
        </div>
        {isLoading ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="animate-pulse">
                <div className="aspect-[16/10] rounded-lg bg-muted" />
                <div className="mt-5 h-6 w-3/4 bg-muted" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p role="alert" className="py-16 text-center text-muted-foreground">
            Articles could not be loaded. Please try again.
          </p>
        ) : !shown.length ? (
          <div className="py-20 text-center">
            <BookOpen className="mx-auto mb-4 h-10 w-10 text-primary" />
            <h2 className="text-xl font-semibold">No articles found</h2>
            <p className="mt-2 text-muted-foreground">Try another topic or search.</p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => {
                setQuery("");
                setTag("All");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => (
              <Link
                key={p.id}
                href={`/blog/${p.slug}`}
                className="group block"
                data-testid={`link-blog-${p.slug}`}
              >
                <article className="glossy-surface shine h-full rounded-3xl p-3 transition-transform duration-300 motion-safe:group-hover:-translate-y-1" data-testid={`card-blog-${p.slug}`}>
                  <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-muted">
                    <img
                      src={articleCover(p)}
                      alt={p.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="px-3 pb-3"><div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
                    <span className="glossy-pill rounded-full px-2.5 py-1 font-semibold text-primary">{p.tags?.[0] ?? "Insights"}</span>
                    <span className="text-muted-foreground">
                      {articleStats(p.content).minutes} min read
                    </span>
                  </div>
                  <h2 className="mt-3 text-xl font-bold leading-snug transition-colors group-hover:text-primary">
                    {p.title}
                  </h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {p.excerpt}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
                    <span className="text-muted-foreground">
                      {p.publishedAt
                        ? new Date(p.publishedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "MetaEdge Creatives Editorial"}
                    </span>
                    <span className="flex items-center gap-1 font-semibold">
                      Read story
                      <ArrowUpRight className="h-4 w-4 text-primary" />
                    </span>
                  </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>
      <section className="relative mx-0 mb-10 overflow-hidden border border-white/30 bg-[linear-gradient(135deg,#C41E3A,#9E162D)] shadow-[0_30px_70px_-30px_rgba(196,30,58,0.6)] sm:mx-4 sm:rounded-[2rem]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(520px circle at 85% 50%, rgb(255 255 255 / 0.22), transparent 60%)" }}
          aria-hidden
        />
        <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-12 sm:px-10">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Your next idea starts here.</h2>
            <p className="mt-2 text-white/70">Let’s turn it into something exceptional.</p>
          </div>
          <Button asChild className="h-12 rounded-full bg-white px-7 text-primary hover:bg-white/90">
            <Link href="/contact">
              Talk to our team
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
