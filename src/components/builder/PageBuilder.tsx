import { usePageCatalog } from "@/hooks/use-page-catalog";
import ExistingPageEditor from "@/components/editor/ExistingPageEditor";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ExternalLink,
  FilePlus2,
  LayoutGrid,
  Pencil,
  Search,
  Trash2,
  Copy,
  FileText,
  List,
  RotateCcw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { type Block, pageSlug, cloneBlock } from "@/lib/builder-blocks";
import { sectionTemplates } from "@/lib/builder-templates";
import Editor, { type BuilderPageRow } from "./Editor";

const starters = [
  { name: "Blank page", sections: [] },
  {
    name: "Landing page",
    sections: [
      "Split hero with image",
      "Three features",
      "Stats counters",
      "Testimonials row",
      "Call to action banner",
    ],
  },
  {
    name: "About page",
    sections: ["Hero with two buttons", "About with checklist", "Stats counters", "FAQ accordion"],
  },
  { name: "Contact page", sections: ["Hero with two buttons", "Contact section"] },
];
const field =
  "min-w-0 rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-hidden focus:border-primary";
export default function PageBuilder() {
  const catalog = usePageCatalog();
  const [existing, setExisting] = useState<{ title: string; path: string } | null>(null);
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["admin_builder_pages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("builder_pages")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as BuilderPageRow[];
    },
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [starter, setStarter] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [err, setErr] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin_builder_pages"] });
  const create = useMutation({
    mutationFn: async (input: { title: string; blocks: Block[]; settings?: object }) => {
      const { data, error } = await supabase
        .from("builder_pages")
        .insert({
          title: input.title,
          slug: pageSlug(input.title),
          blocks: input.blocks as never,
          settings: (input.settings ?? {}) as never,
          published: false,
        })
        .select("id")
        .single();
      if (error) throw error;
      return data.id;
    },
    onSuccess: async (id) => {
      setTitle("");
      setCreating(false);
      setErr("");
      await refresh();
      setOpenId(id);
    },
    onError: () => setErr("Could not create the page. Use a unique page name."),
  });
  const update = useMutation({
    mutationFn: async ({ id, title }: { id: string; title: string }) => {
      const { error } = await supabase
        .from("builder_pages")
        .update({ title, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => setErr("Could not rename the page."),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("builder_pages").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => setErr("Could not delete the page."),
  });
  const reset = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("builder_page_revisions")
        .select("title, blocks, settings")
        .eq("page_id", id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("This page has no saved revision yet.");
      const result = await supabase
        .from("builder_pages")
        .update({
          title: data.title,
          blocks: data.blocks,
          settings: data.settings,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);
      if (result.error) throw result.error;
    },
    onSuccess: refresh,
    onError: (e: Error) => setErr(e.message),
  });
  const shown = useMemo(
    () =>
      (list.data ?? [])
        .filter((p) => !p.slug.startsWith("site-"))
        .filter(
          (p) =>
            p.title.toLowerCase().includes(search.toLowerCase()) &&
            (status === "all" || p.published === (status === "live")),
        ),
    [list.data, search, status],
  );
  const siteShown = catalog.filter(
    (p) =>
      `${p.title} ${p.path}`.toLowerCase().includes(search.toLowerCase()) && status !== "draft",
  );
  if (existing)
    return (
      <ExistingPageEditor key={existing.path} {...existing} onClose={() => setExisting(null)} />
    );
  const open = list.data?.find((p) => p.id === openId);
  if (open)
    return (
      <Editor
        key={open.id}
        page={open}
        onClose={() => {
          setOpenId(null);
          void refresh();
        }}
      />
    );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-background px-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-hidden"
            aria-label="Search pages"
            placeholder="Search pages…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select
          aria-label="Page status"
          className={field}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All pages</option>
          <option value="live">Live</option>
          <option value="draft">Draft</option>
        </select>
        <div className="flex gap-1">
          <Button
            variant={view === "grid" ? "secondary" : "ghost"}
            size="icon"
            title="Grid view"
            aria-label="Grid view"
            onClick={() => setView("grid")}
          >
            <LayoutGrid />
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="icon"
            title="List view"
            aria-label="List view"
            onClick={() => setView("list")}
          >
            <List />
          </Button>
        </div>
        <Button onClick={() => setCreating(true)}>
          <FilePlus2 />
          New page
        </Button>
      </div>
      {err && (
        <p role="alert" className="text-sm text-destructive">
          {err}
        </p>
      )}
      {creating && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const chosen = starters[starter];
            if (title.trim() && chosen)
              create.mutate({
                title: title.trim(),
                blocks: chosen.sections.flatMap(
                  (n) => sectionTemplates.find((t) => t.name === n)?.make() ?? [],
                ),
              });
          }}
          className="grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-2"
        >
          <h2 className="font-semibold sm:col-span-2">New page</h2>
          <input
            required
            aria-label="New page name"
            className={field}
            placeholder="Page name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <select
            aria-label="Page template"
            className={field}
            value={starter}
            onChange={(e) => setStarter(Number(e.target.value))}
          >
            {starters.map((s, i) => (
              <option key={s.name} value={i}>
                {s.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={create.isPending}>
              <FilePlus2 />
              Create page
            </Button>
            <Button variant="ghost" type="button" onClick={() => setCreating(false)}>
              <X />
              Cancel
            </Button>
          </div>
        </form>
      )}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Website pages</h2>
          <span className="text-sm text-muted-foreground">{siteShown.length} pages</span>
        </div>
        <div
          className={`grid grid-cols-[minmax(0,1fr)] gap-4 ${view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : ""}`}
        >
          {siteShown.map((p) => (
            <article key={p.path} className={`min-w-0 rounded-2xl p-5 portal-gloss ${view === "list" ? "flex flex-wrap items-center justify-between gap-4" : ""}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-semibold">{p.title}</h3>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{p.path}</p>
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{p.kind}</span>
              </div>
              <div className={`flex gap-2 ${view === "list" ? "" : "mt-5"}`}>
                <Button size="sm" onClick={() => setExisting(p)}>
                  <Pencil />
                  Edit page
                </Button>
                <Button asChild size="sm" variant="outline">
                  <a href={p.path} target="_blank" rel="noreferrer">
                    <ExternalLink />
                    View
                  </a>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <h2 className="border-t border-border pt-5 font-semibold">Custom pages</h2>
      {list.isError && (
        <p role="alert" className="text-destructive">
          Could not load pages.
        </p>
      )}
      {list.isLoading ? (
        <p className="py-8 text-muted-foreground">Loading pages…</p>
      ) : (
        <div
          className={`grid grid-cols-[minmax(0,1fr)] gap-4 ${view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3" : ""}`}
        >
          {shown.map((p) => (
            <article key={p.id} className="rounded-lg border border-border bg-card p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-semibold">{p.title}</h3>
                  <p className="mt-1 truncate text-xs text-muted-foreground">/p/{p.slug}</p>
                </div>
                <span className="rounded bg-primary/10 px-2 py-1 text-xs text-primary">
                  {p.published ? "Live" : "Draft"}
                </span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => setOpenId(p.id)}>
                  <Pencil />
                  Edit
                </Button>
                <Button asChild variant="outline" size="sm">
                  <a href={`/p/${p.slug}`} target="_blank" rel="noreferrer">
                    <ExternalLink />
                    View
                  </a>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const name = prompt("Page name", p.title);
                    if (name?.trim()) update.mutate({ id: p.id, title: name.trim() });
                  }}
                >
                  <Pencil />
                  Rename
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    create.mutate({
                      title: `${p.title} copy ${Date.now().toString().slice(-6)}`,
                      blocks: (p.blocks ?? []).map(cloneBlock),
                      settings: p.settings,
                    })
                  }
                >
                  <Copy />
                  Duplicate
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (confirm("Restore the earliest saved revision?")) reset.mutate(p.id);
                  }}
                >
                  <RotateCcw />
                  Reset edits
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  title="Delete page"
                  aria-label={`Delete ${p.title}`}
                  onClick={() => {
                    if (confirm(`Delete "${p.title}"?`)) remove.mutate(p.id);
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
      {!list.isLoading && shown.length === 0 && (
        <div className="border border-dashed border-border p-12 text-center text-muted-foreground">
          <FileText className="mx-auto mb-3 h-8 w-8" />
          No pages found
        </div>
      )}
    </div>
  );
}
