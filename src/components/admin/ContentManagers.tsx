import { articleStats, articleCover } from "@/lib/article-utils";
import { Grid3x3, List } from "lucide-react";
import { lazy, Suspense } from "react";
import { Button } from "@/components/ui/button";
import ImagePicker from "@/components/editor/ImagePicker";
import ArticleContent from "@/components/editor/ArticleContent";
const RichArticleEditor = lazy(() => import("@/components/editor/RichArticleEditor"));
import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Search,
  ArrowUp,
  ArrowDown,
  Briefcase,
  Newspaper,
  HelpCircle,
  ExternalLink,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { pageSlug } from "@/lib/builder-blocks";

const card = "rounded-lg border border-border bg-card shadow-sm";
export const fieldCls =
  "w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/15";
const lines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
const errMsg = (e: Error, what: string) =>
  e.message.includes("duplicate")
    ? `A ${what} with this title already exists.`
    : `Could not save the ${what}.`;

function Head({
  icon: I,
  title,
  desc,
  action,
}: {
  icon: typeof Plus;
  title: string;
  desc: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
          <I className="h-6 w-6" />
        </span>
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="text-sm text-muted-foreground">{desc}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
const Status = ({ on }: { on: boolean }) => (
  <span
    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${on ? "bg-emerald-500/15 text-emerald-700" : "bg-muted text-muted-foreground"}`}
  >
    {on ? "Live" : "Hidden"}
  </span>
);
const L = ({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) => (
  <label className={`grid gap-1.5 text-xs font-semibold text-muted-foreground ${className}`}>
    {label}
    {children}
  </label>
);

// ---------------- Blog ----------------
type PostForm = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  tags: string;
  published: boolean;
  published_at: string;
};
const emptyPost: PostForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  cover_image: "",
  tags: "",
  published: true,
  published_at: "",
};

export function ArticlePreview({ md }: { md: string }) {
  return <ArticleContent content={md} />;
}

export function BlogManager() {
  const qc = useQueryClient();
  const [f, setF] = useState<PostForm | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [err, setErr] = useState("");
  const list = useQuery({
    queryKey: ["admin_posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("published_at", { ascending: false, nullsFirst: true });
      if (error) throw error;
      return data ?? [];
    },
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin_posts"] });
    qc.invalidateQueries({ queryKey: ["blog_posts"] });
    qc.invalidateQueries({ queryKey: ["admin_overview"] });
  };
  const save = useMutation({
    mutationFn: async (form: PostForm) => {
      const row = {
        title: form.title.trim(),
        slug: pageSlug(form.slug || form.title),
        excerpt: form.excerpt.trim(),
        content: form.content,
        cover_image: form.cover_image.trim() || null,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        published: form.published,
        published_at: form.published_at
          ? new Date(form.published_at).toISOString()
          : new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const { error } = editId
        ? await supabase.from("blog_posts").update(row).eq("id", editId)
        : await supabase.from("blog_posts").insert(row);
      if (error) throw error;
    },
    onSuccess: () => {
      setF(null);
      setEditId(null);
      setErr("");
      refresh();
    },
    onError: (e: Error) => setErr(errMsg(e, "post")),
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("blog_posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: (e: Error) => setErr(e.message),
  });
  const toggle = useMutation({
    mutationFn: async (r: { id: string; published: boolean }) => {
      const { error } = await supabase
        .from("blog_posts")
        .update({ published: !r.published })
        .eq("id", r.id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: (e: Error) => setErr(e.message),
  });

  const { words, minutes } = articleStats(f?.content ?? "");
  const shown = useMemo(
    () => (list.data ?? []).filter((p) => p.title.toLowerCase().includes(q.toLowerCase())),
    [list.data, q],
  );

  if (f)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(f);
        }}
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">{editId ? "Edit article" : "Write a new article"}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm">
              <input
                type="checkbox"
                checked={f.published}
                onChange={(e) => setF({ ...f, published: e.target.checked })}
                className="accent-[hsl(var(--primary))]"
              />
              Publish on the blog
            </label>
            <Button
              type="button"
              onClick={() => {
                setF(null);
                setEditId(null);
              }}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Cancel
            </Button>
            <Button
              disabled={save.isPending}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
            >
              {save.isPending
                ? "Saving…"
                : editId
                  ? "Save changes"
                  : f.published
                    ? "Publish article"
                    : "Save draft"}
            </Button>
          </div>
        </div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className={`${card} overflow-hidden`}>
            <input
              required
              aria-label="Article title"
              placeholder="Article title"
              value={f.title}
              onChange={(e) => setF({ ...f, title: e.target.value })}
              className="w-full border-b border-border bg-transparent px-6 py-5 text-3xl font-bold outline-hidden placeholder:text-muted-foreground/50"
            />
            <div className="p-4">
              <Suspense fallback={<p>Loading article editor…</p>}>
                <RichArticleEditor
                  key={editId ?? "new"}
                  value={f.content}
                  onChange={(content) =>
                    setF((current) => (current ? { ...current, content } : current))
                  }
                />
              </Suspense>
            </div>
            <p className="border-t border-border px-6 py-2 text-xs text-muted-foreground">
              {words} words · about {minutes} min read
            </p>
          </div>
          <aside className="space-y-4">
            <div className={`${card} space-y-3 p-5`}>
              <p className="font-semibold">Post details</p>
              <L label="Web address">
                <input
                  className={fieldCls}
                  placeholder={pageSlug(f.title) || "auto from title"}
                  value={f.slug}
                  onChange={(e) => setF({ ...f, slug: e.target.value })}
                />
              </L>
              <L label="Short summary (shown on the blog list)">
                <textarea
                  required
                  className={`${fieldCls} min-h-24`}
                  value={f.excerpt}
                  onChange={(e) => setF({ ...f, excerpt: e.target.value })}
                />
              </L>
              <L label="Tags (comma separated)">
                <input
                  className={fieldCls}
                  placeholder="SEO, Marketing"
                  value={f.tags}
                  onChange={(e) => setF({ ...f, tags: e.target.value })}
                />
              </L>
              <L label="Publish date">
                <input
                  type="datetime-local"
                  className={fieldCls}
                  value={f.published_at}
                  onChange={(e) => setF({ ...f, published_at: e.target.value })}
                />
              </L>
            </div>
            <div className={`${card} space-y-3 p-5`}>
              <ImagePicker
                label="Featured image"
                value={f.cover_image}
                onChange={(cover_image) => setF({ ...f, cover_image })}
              />
            </div>
            <div className={`${card} p-5`}>
              <p className="text-xs font-semibold text-muted-foreground">Google preview</p>
              <p className="mt-2 truncate text-sm text-sky-700">{f.title || "Article title"}</p>
              <p className="truncate text-xs text-emerald-700">
                metaedgecreatives.com/blog/{pageSlug(f.slug || f.title)}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                {f.excerpt || "Your summary appears here."}
              </p>
            </div>
          </aside>
        </div>
      </form>
    );

  return (
    <div>
      <Head
        icon={Newspaper}
        title="Blog"
        desc="Articles"
        action={
          <Button
            onClick={() => {
              setF(emptyPost);
              setEditId(null);
            }}
            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25"
          >
            <Plus className="h-4 w-4" />
            Write article
          </Button>
        }
      />
      <label className="mb-4 flex max-w-sm items-center gap-2 rounded-lg border border-border bg-card px-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          aria-label="Search articles"
          placeholder="Search articles"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full bg-transparent py-2 text-sm outline-hidden"
        />
      </label>
      <div className="mb-5 flex justify-end gap-1">
        <Button
          variant={view === "grid" ? "secondary" : "ghost"}
          size="icon"
          aria-label="Grid view"
          onClick={() => setView("grid")}
        >
          <Grid3x3 className="h-4 w-4" />
        </Button>
        <Button
          variant={view === "list" ? "secondary" : "ghost"}
          size="icon"
          aria-label="List view"
          onClick={() => setView("list")}
        >
          <List className="h-4 w-4" />
        </Button>
      </div>
      {err && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {err}
        </p>
      )}
      {list.error && (
        <p role="alert" className="mb-4 text-destructive">
          Could not load articles. Please try again.
        </p>
      )}
      {list.isLoading && <p className="py-8 text-muted-foreground">Loading articles…</p>}
      {!list.isLoading && !shown.length && (
        <p className="py-8 text-muted-foreground">No articles found.</p>
      )}
      <div className={view === "grid" ? "grid gap-5 md:grid-cols-2 xl:grid-cols-3" : "grid gap-4"}>
        {shown.map((p) => (
          <article
            key={p.id}
            className={`${card} group overflow-hidden ${view === "list" ? "sm:grid sm:grid-cols-[220px_minmax(0,1fr)]" : ""}`}
          >
            <img
              src={articleCover({ title: p.title, tags: p.tags, coverImage: p.cover_image })}
              alt={p.title}
              className="aspect-[16/10] h-full max-h-64 w-full object-cover"
            />
            <div className="p-5">
              <div className="flex items-center justify-between gap-2">
                <Status on={p.published} />
                <span className="text-xs text-muted-foreground">
                  {p.published_at ? new Date(p.published_at).toLocaleDateString() : ""}
                </span>
              </div>
              <h3 className="mt-2 line-clamp-2 font-semibold">{p.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.excerpt}</p>
              <div className="mt-4 flex gap-2">
                <Button
                  onClick={() => {
                    setEditId(p.id);
                    setF({
                      title: p.title,
                      slug: p.slug,
                      excerpt: p.excerpt,
                      content: p.content,
                      cover_image: p.cover_image ?? "",
                      tags: (p.tags ?? []).join(", "),
                      published: p.published,
                      published_at: p.published_at
                        ? new Date(
                            new Date(p.published_at).getTime() -
                              new Date(p.published_at).getTimezoneOffset() * 60000,
                          )
                            .toISOString()
                            .slice(0, 16)
                        : "",
                    });
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-foreground px-3 py-2 text-sm font-semibold text-background"
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
                <Button
                  aria-label={p.published ? "Hide article" : "Publish article"}
                  title={p.published ? "Hide" : "Publish"}
                  onClick={() => toggle.mutate(p)}
                  className="rounded-lg border border-border p-2 hover:bg-muted"
                >
                  {p.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <a
                  aria-label="Open article"
                  href={`/blog/${p.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-border p-2 hover:bg-muted"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <Button
                  aria-label="Delete article"
                  onClick={() => {
                    if (confirm(`Delete "${p.title}"?`)) del.mutate(p.id);
                  }}
                  className="rounded-lg border border-border p-2 text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </article>
        ))}
        {list.data && shown.length === 0 && (
          <p className="col-span-full rounded-lg border-2 border-dashed border-border p-10 text-center text-muted-foreground">
            No articles yet.
          </p>
        )}
      </div>
    </div>
  );
}

// ---------------- Careers ----------------
type JobForm = {
  title: string;
  type: string;
  location: string;
  description: string;
  responsibilities: string;
  requirements: string;
  published: boolean;
};
const emptyJob: JobForm = {
  title: "",
  type: "Full-time",
  location: "Remote",
  description: "",
  responsibilities: "",
  requirements: "",
  published: true,
};

export function CareersManager() {
  const qc = useQueryClient();
  const [f, setF] = useState<JobForm | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const list = useQuery({
    queryKey: ["admin_careers"],
    queryFn: async () =>
      (await supabase.from("careers").select("*").order("created_at", { ascending: false })).data ??
      [],
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin_careers"] });
    qc.invalidateQueries({ queryKey: ["careers"] });
    qc.invalidateQueries({ queryKey: ["admin_overview"] });
  };
  const save = useMutation({
    mutationFn: async (x: JobForm) => {
      const row = {
        title: x.title.trim(),
        slug: pageSlug(x.title),
        type: x.type,
        location: x.location.trim() || "Remote",
        description: x.description.trim(),
        responsibilities: lines(x.responsibilities),
        requirements: lines(x.requirements),
        published: x.published,
      };
      const { error } = editId
        ? await supabase.from("careers").update(row).eq("id", editId)
        : await supabase.from("careers").insert(row);
      if (error) throw error;
    },
    onSuccess: () => {
      setF(null);
      setEditId(null);
      setErr("");
      refresh();
    },
    onError: (e: Error) => setErr(errMsg(e, "job")),
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("careers").delete().eq("id", id);
    },
    onSuccess: refresh,
  });
  const toggle = useMutation({
    mutationFn: async (r: { id: string; published: boolean }) => {
      await supabase.from("careers").update({ published: !r.published }).eq("id", r.id);
    },
    onSuccess: refresh,
  });

  return (
    <div>
      <Head
        icon={Briefcase}
        title="Careers"
        desc="Post job openings. Applications and resumes are stored here and also sent to Workspace Hub and your CRM."
        action={
          <Button
            onClick={() => {
              setF(emptyJob);
              setEditId(null);
            }}
            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25"
          >
            <Plus className="h-4 w-4" />
            Post a job
          </Button>
        }
      />
      <div className={`grid gap-6 ${f ? "xl:grid-cols-[minmax(0,1fr)_420px]" : ""}`}>
        <div className="space-y-3">
          {list.data?.map((j) => (
            <div
              key={j.id}
              className={`${card} flex flex-wrap items-center gap-4 p-5 transition hover:shadow-md ${editId === j.id ? "ring-2 ring-primary" : ""}`}
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Briefcase className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{j.title}</p>
                  <Status on={j.published} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {j.type} · {j.location} · {j.requirements.length} requirements
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setEditId(j.id);
                    setF({
                      title: j.title,
                      type: j.type,
                      location: j.location,
                      description: j.description,
                      responsibilities: j.responsibilities.join("\n"),
                      requirements: j.requirements.join("\n"),
                      published: j.published,
                    });
                  }}
                  className="flex items-center gap-2 rounded-lg bg-foreground px-3 py-2 text-sm font-semibold text-background"
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
                <Button
                  aria-label={j.published ? "Hide job" : "Show job"}
                  onClick={() => toggle.mutate(j)}
                  className="rounded-lg border border-border p-2 hover:bg-muted"
                >
                  {j.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <a
                  aria-label="Open job page"
                  href={`/careers/${j.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-border p-2 hover:bg-muted"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <Button
                  aria-label="Delete job"
                  onClick={() => {
                    if (confirm(`Delete "${j.title}"?`)) del.mutate(j.id);
                  }}
                  className="rounded-lg border border-border p-2 text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          {list.data?.length === 0 && (
            <p className="rounded-lg border-2 border-dashed border-border p-10 text-center text-muted-foreground">
              No job openings yet.
            </p>
          )}
        </div>
        {f && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate(f);
            }}
            className={`${card} h-fit space-y-3 p-6 xl:sticky xl:top-24`}
          >
            <div className="flex items-center justify-between">
              <p className="text-lg font-bold">{editId ? "Edit job" : "New job opening"}</p>
              <Button
                type="button"
                aria-label="Close"
                onClick={() => {
                  setF(null);
                  setEditId(null);
                }}
                className="rounded-lg p-1 hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <L label="Job title">
              <input
                required
                className={fieldCls}
                value={f.title}
                onChange={(e) => setF({ ...f, title: e.target.value })}
              />
            </L>
            <div className="grid grid-cols-2 gap-3">
              <L label="Type">
                <select
                  className={fieldCls}
                  value={f.type}
                  onChange={(e) => setF({ ...f, type: e.target.value })}
                >
                  {["Full-time", "Part-time", "Contract", "Internship", "Freelance"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </L>
              <L label="Location">
                <input
                  className={fieldCls}
                  value={f.location}
                  onChange={(e) => setF({ ...f, location: e.target.value })}
                />
              </L>
            </div>
            <L label="Description">
              <textarea
                required
                className={`${fieldCls} min-h-24`}
                value={f.description}
                onChange={(e) => setF({ ...f, description: e.target.value })}
              />
            </L>
            <L label="Responsibilities (one per line)">
              <textarea
                className={`${fieldCls} min-h-28`}
                value={f.responsibilities}
                onChange={(e) => setF({ ...f, responsibilities: e.target.value })}
              />
            </L>
            <L label="Requirements (one per line)">
              <textarea
                className={`${fieldCls} min-h-28`}
                value={f.requirements}
                onChange={(e) => setF({ ...f, requirements: e.target.value })}
              />
            </L>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={f.published}
                onChange={(e) => setF({ ...f, published: e.target.checked })}
                className="accent-[hsl(var(--primary))]"
              />
              Show on the Careers page
            </label>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <Button
              disabled={save.isPending}
              className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
            >
              {save.isPending ? "Saving…" : editId ? "Save changes" : "Post job"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

// ---------------- FAQs ----------------
export function FaqManager() {
  const qc = useQueryClient();
  const [f, setF] = useState({ question: "", answer: "" });
  const [editId, setEditId] = useState<string | null>(null);
  const list = useQuery({
    queryKey: ["admin_faqs"],
    queryFn: async () =>
      (await supabase.from("faqs").select("*").order("display_order")).data ?? [],
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin_faqs"] });
    qc.invalidateQueries({ queryKey: ["faqs"] });
  };
  const save = useMutation({
    mutationFn: async () => {
      const row = { question: f.question.trim(), answer: f.answer.trim() };
      const { error } = editId
        ? await supabase.from("faqs").update(row).eq("id", editId)
        : await supabase
            .from("faqs")
            .insert({ ...row, display_order: (list.data?.length ?? 0) + 1 });
      if (error) throw error;
    },
    onSuccess: () => {
      setF({ question: "", answer: "" });
      setEditId(null);
      refresh();
    },
  });
  const swap = useMutation({
    mutationFn: async ([a, b]: [
      { id: string; display_order: number },
      { id: string; display_order: number },
    ]) => {
      await supabase.from("faqs").update({ display_order: b.display_order }).eq("id", a.id);
      await supabase
        .from("faqs")
        .update({
          display_order:
            a.display_order === b.display_order ? a.display_order + 1 : a.display_order,
        })
        .eq("id", b.id);
    },
    onSuccess: refresh,
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("faqs").delete().eq("id", id);
    },
    onSuccess: refresh,
  });
  const toggle = useMutation({
    mutationFn: async (r: { id: string; is_active: boolean }) => {
      await supabase.from("faqs").update({ is_active: !r.is_active }).eq("id", r.id);
    },
    onSuccess: refresh,
  });
  const data = list.data ?? [];
  return (
    <div>
      <Head icon={HelpCircle} title="FAQs" desc="Questions and answers shown on the FAQ page." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-2">
          {data.map((x, i) => (
            <div
              key={x.id}
              className={`${card} flex items-start gap-3 p-4 ${editId === x.id ? "ring-2 ring-primary" : ""}`}
            >
              <div className="flex flex-col">
                <Button
                  aria-label="Move up"
                  disabled={i === 0}
                  onClick={() => swap.mutate([x, data[i - 1]!])}
                  className="rounded p-1 hover:bg-muted disabled:opacity-20"
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  aria-label="Move down"
                  disabled={i === data.length - 1}
                  onClick={() => swap.mutate([x, data[i + 1]!])}
                  className="rounded p-1 hover:bg-muted disabled:opacity-20"
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{x.question}</p>
                  <Status on={x.is_active} />
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{x.answer}</p>
              </div>
              <Button
                aria-label="Edit question"
                onClick={() => {
                  setEditId(x.id);
                  setF({ question: x.question, answer: x.answer });
                }}
                className="rounded-lg border border-border p-2 hover:bg-muted"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                aria-label={x.is_active ? "Hide question" : "Show question"}
                onClick={() => toggle.mutate(x)}
                className="rounded-lg border border-border p-2 hover:bg-muted"
              >
                {x.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button
                aria-label="Delete question"
                onClick={() => {
                  if (confirm("Delete this question?")) del.mutate(x.id);
                }}
                className="rounded-lg border border-border p-2 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
          className={`${card} h-fit space-y-3 p-6`}
        >
          <p className="text-lg font-bold">{editId ? "Edit question" : "Add a question"}</p>
          <L label="Question">
            <input
              required
              className={fieldCls}
              value={f.question}
              onChange={(e) => setF({ ...f, question: e.target.value })}
            />
          </L>
          <L label="Answer">
            <textarea
              required
              className={`${fieldCls} min-h-32`}
              value={f.answer}
              onChange={(e) => setF({ ...f, answer: e.target.value })}
            />
          </L>
          <div className="flex gap-2">
            <Button
              disabled={save.isPending}
              className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
            >
              {editId ? "Save changes" : "Add question"}
            </Button>
            {editId && (
              <Button
                type="button"
                onClick={() => {
                  setEditId(null);
                  setF({ question: "", answer: "" });
                }}
                className="rounded-lg border border-border px-4 text-sm"
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
