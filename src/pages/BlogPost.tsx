import { useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, Clock, Link2 } from "lucide-react";
import ArticleContent from "@/components/editor/ArticleContent";
import { Button } from "@/components/ui/button";
import { Link, useParams } from "@/lib/wouter-compat";
import { useBlogPost, useBlogPosts } from "@/hooks/use-content";
import { articleCover, articleStats, articleHeadings } from "@/lib/article-utils";
export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading, error } = useBlogPost(slug);
  const { data: posts = [] } = useBlogPosts();
  const article = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  if (isLoading)
    return (
      <div className="mx-auto max-w-4xl animate-pulse px-5 pb-20 pt-40">
        <div className="h-12 bg-muted" />
        <div className="mt-8 aspect-video bg-muted" />
      </div>
    );
  if (error || !post)
    return (
      <div className="px-5 py-40 text-center">
        <BookOpen className="mx-auto h-12 w-12 text-primary" />
        <h1 className="my-6 text-3xl font-bold">Article not found</h1>
        <Button asChild>
          <Link href="/blog">Back to the journal</Link>
        </Button>
      </div>
    );
  const headings = articleHeadings(post.content);
  return (
    <div className="relative overflow-x-clip pt-24 sm:pt-28">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[720px]"
        style={{ background: "radial-gradient(700px circle at 20% 10%, hsl(350 78% 42% / 0.14), transparent 60%), radial-gradient(600px circle at 85% 30%, hsl(350 78% 42% / 0.08), transparent 60%)" }}
        aria-hidden
      />
      <header className="relative mx-auto max-w-4xl px-5 pb-10 pt-9 text-center sm:px-8 sm:pt-12">
        <Button asChild variant="ghost" className="glossy-surface mb-8 rounded-full px-5">
          <Link href="/blog">
            <ArrowLeft className="mr-2 h-4 w-4" />
            MetaEdge Creatives Journal
          </Link>
        </Button>
        <div className="mb-5 flex flex-wrap justify-center gap-2 text-xs font-semibold text-primary">
          {(post.tags ?? ["Insights"]).map((t) => (
            <span key={t} className="glossy-pill rounded-full px-3 py-1">{t}</span>
          ))}
        </div>
        <h1
          className="text-3xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
          data-testid="heading-blog-post"
        >
          {post.title}
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>
        <div className="glossy-surface mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-between gap-4 rounded-full px-4 py-3 text-left">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full glossy-cta text-xs font-bold text-primary-foreground">
              ME
            </span>
            <div>
              <p className="text-sm font-semibold">MetaEdge Creatives Editorial</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {post.publishedAt
                  ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })
                  : ""}
              </p>
            </div>
          </div>
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-4 w-4" />
            {articleStats(post.content).minutes} min read
          </span>
        </div>
      </header>
      <figure className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <img
          src={articleCover(post)}
          alt={post.title}
          className="aspect-[16/9] w-full rounded-[2rem] border border-white/80 object-cover shadow-[0_40px_90px_-40px_hsl(350_78%_30%/0.55)]"
          data-testid="img-blog-cover"
        />
      </figure>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[210px_minmax(0,720px)] lg:gap-16">
        <aside className="glossy-surface self-start rounded-3xl p-5 lg:sticky lg:top-28">
          <p className="mb-4 text-xs font-bold uppercase text-muted-foreground">In this article</p>
          <nav aria-label="Article contents" className="flex flex-col items-start gap-3">
            {headings.map((h, i) => (
              <Button
                key={`${h}-${i}`}
                variant="ghost"
                className="h-auto justify-start whitespace-normal border-l-2 border-primary/20 rounded-none py-0 pl-3 pr-0 text-left text-sm font-normal text-muted-foreground hover:border-primary hover:text-primary"
                onClick={() =>
                  article.current
                    ?.querySelectorAll("h1,h2,h3,h4,h5,h6")
                    [i]?.scrollIntoView({ behavior: "smooth", block: "center" })
                }
              >
                {h}
              </Button>
            ))}
          </nav>
          <Button
            variant="outline"
            className="mt-6 w-full gap-2 rounded-full"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href);
                setCopied(true);
              } catch {
                setCopied(false);
              }
            }}
          >
            <Link2 className="h-4 w-4" />
            {copied ? "Link copied" : "Copy article link"}
          </Button>
        </aside>
        <article ref={article} className="glossy-surface min-w-0 rounded-[2rem] p-6 text-base sm:p-10 sm:text-lg" data-testid="blog-content">
          <ArticleContent content={post.content} />
          <div className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">
            Published by MetaEdge Creatives · Design, development & digital growth
          </div>
        </article>
      </div>
      {posts.filter((p) => p.id !== post.id).length > 0 && (
        <section className="relative">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
            <h2 className="mb-7 text-2xl font-bold">More from the journal</h2>
            <div className="grid gap-7 md:grid-cols-3">
              {posts
                .filter((p) => p.id !== post.id)
                .slice(0, 3)
                .map((p) => (
                  <Link key={p.id} href={`/blog/${p.slug}`} className="group glossy-surface shine block rounded-3xl p-3 transition-transform motion-safe:hover:-translate-y-1">
                    <img
                      src={articleCover(p)}
                      alt={p.title}
                      loading="lazy"
                      className="aspect-[16/10] w-full rounded-2xl object-cover"
                    />
                    <h3 className="mt-4 px-2 font-bold group-hover:text-primary">{p.title}</h3>
                    <span className="mt-3 flex items-center gap-2 px-2 pb-2 text-xs font-semibold text-primary">
                      Read story
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </Link>
                ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
