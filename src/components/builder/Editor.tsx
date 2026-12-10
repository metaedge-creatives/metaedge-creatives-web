import { mergeWebsiteConfig, type WebsiteConfig } from "@/lib/website-config";
import { createPortal } from "react-dom";
import { parseLayoutImport } from "@/lib/page-import";
import { usePageCatalog } from "@/hooks/use-page-catalog";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  Save,
  Plus,
  LayoutGrid,
  Layers,
  LayoutTemplate,
  Settings2,
  History,
  Search,
  Copy,
  Trash2,
  ChevronUp,
  ChevronDown,
  GripVertical,
  ClipboardPaste,
  Paintbrush,
  ChevronRight,
  X,
  Check,
  Keyboard,
  Download,
  Upload,
  PanelLeftClose,
  PanelLeftOpen,
  icons as lucideIcons,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  type Block,
  type BlockType,
  type Device,
  type PageSettings,
  type WidgetCategory,
  ADVANCED_GROUPS,
  DEVICE_WIDTH,
  STYLE_GROUPS,
  blockCatalog,
  cloneBlock,
  countBlocks,
  duplicateBlock,
  findBlock,
  insertBlock,
  locate,
  moveBlock,
  newBlock,
  pageSlug,
  removeBlock,
  treeCss,
  updateBlock,
} from "@/lib/builder-blocks";
import { sectionTemplates } from "@/lib/builder-templates";
import { BlockNode, pageVars } from "./BlockView";
import { FieldInput, inputCls } from "./Fields";
import { useHistory } from "./use-history";
import { Button } from "@/components/ui/button";
import { useWebsiteConfig } from "@/hooks/use-website-config";

export type BuilderPageRow = {
  id: string;
  slug: string;
  title: string;
  blocks: Block[];
  settings: PageSettings;
  published: boolean;
  updated_at: string;
};
export type EditorDocument = {
  blocks: Block[];
  settings: PageSettings;
  title: string;
  slug: string;
  published: boolean;
};
type Doc = EditorDocument;
type Drag =
  | { kind: "new"; type: BlockType }
  | { kind: "move"; id: string }
  | { kind: "template"; index: number };
type Target = {
  parent: string | null;
  index: number;
  id?: string;
  edge?: "top" | "bottom" | "left" | "right";
};
type Tab = "widgets" | "edit" | "navigator" | "templates" | "settings" | "revisions";

const pascal = (s: string) =>
  s
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
export const WidgetIcon = ({ name, className }: { name: string; className?: string }) => {
  const I = (lucideIcons as Record<string, typeof Plus>)[pascal(name)] ?? Plus;
  return <I className={className} />;
};
const CATS: WidgetCategory[] = ["Layout", "Basic", "General", "Media", "Marketing", "Dynamic"];
const labelOf = (b: Block) => b.props["_name"] || blockCatalog[b.type].label;
const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

export default function Editor({
  page,
  onClose,
  originalPath,
  onSave,
}: {
  page: BuilderPageRow;
  onClose: () => void;
  originalPath?: string;
  onSave?: (doc: EditorDocument) => Promise<void>;
}) {
  const catalog = usePageCatalog();
  const [finder, setFinder] = useState(false);
  const [finderQuery, setFinderQuery] = useState("");
  const [preview, setPreview] = useState(false);
  const importInput = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const { data: siteConfig } = useWebsiteConfig();
  const [panelOpen, setPanelOpen] = useState(true);
  const hist = useHistory<Doc>({
    blocks: page.blocks ?? [],
    settings: page.settings ?? {},
    title: page.title,
    slug: page.slug,
    published: page.published,
  });
  const doc = hist.state;
  const [saved, setSaved] = useState(() => JSON.stringify(doc));
  const [liveSlug, setLiveSlug] = useState(page.slug);
  const dirty = useMemo(() => JSON.stringify(doc) !== saved, [doc, saved]);
  const [selected, setSelected] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [tab, setTab] = useState<Tab>("widgets");
  const [editTab, setEditTab] = useState<"content" | "style" | "advanced">("content");
  const [drag, setDrag] = useState<Drag | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [clip, setClip] = useState<Block | null>(null);
  const [styleClip, setStyleClip] = useState<Record<string, string> | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; id: string } | null>(null);
  const [toast, setToast] = useState("");
  const [showKeys, setShowKeys] = useState(false);
  const say = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(""), 2200);
  };

  const saveSection = async (id: string) => {
    const block = findBlock(doc.blocks, id);
    if (!block) return;
    const name = prompt("Section name", labelOf(block));
    if (!name?.trim()) return;
    try {
      const current = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "website_editor")
        .maybeSingle();
      if (current.error) throw current.error;
      const value = mergeWebsiteConfig(current.data?.value as Partial<WebsiteConfig>);
      const result = await supabase
        .from("site_settings")
        .upsert({
          key: "website_editor",
          enabled: true,
          value: {
            ...value,
            savedSections: [
              ...value.savedSections,
              { id: crypto.randomUUID(), name: name.trim(), blocks: [cloneBlock(block)] },
            ],
          } as never,
          updated_at: new Date().toISOString(),
        });
      if (result.error) throw result.error;
      await qc.invalidateQueries({ queryKey: ["website_config"] });
      say("Section saved to templates");
    } catch {
      say("Could not save the section.");
    }
  };
  const setBlocks = useCallback(
    (fn: (b: Block[]) => Block[], coalesce?: string) =>
      hist.set((d) => ({ ...d, blocks: fn(d.blocks) }), coalesce),
    [hist],
  );
  const sel = selected ? findBlock(doc.blocks, selected) : null;

  const select = (id: string | null) => {
    if (id) setPanelOpen(true);
    setSelected(id);
    if (id) setTab("edit");
    setMenu(null);
  };
  const addBlock = (b: Block | Block[], at?: Target) => {
    const list = Array.isArray(b) ? b : [b];
    setBlocks((tree) => {
      let t = tree;
      let parent: string | null = at?.parent ?? null;
      let index = at?.index ?? tree.length;
      if (!at && selected) {
        const loc = locate(tree, selected);
        const s = findBlock(tree, selected);
        if (s?.type === "container") {
          parent = s.id;
          index = s.children?.length ?? 0;
        } else if (loc) {
          parent = loc[0];
          index = loc[1] + 1;
        }
      }
      list.forEach((x, i) => {
        t = insertBlock(t, parent, index + i, x);
      });
      return t;
    });
    setSelected(list[0]?.id ?? null);
    setTab("edit");
    setEditTab("content");
  };
  const remove = (id: string) => {
    setBlocks((t) => removeBlock(t, id));
    if (selected === id) {
      setSelected(null);
      setTab("widgets");
    }
  };
  const dupe = (id: string) => {
    let nid: string | null = null;
    setBlocks((t) => {
      const r = duplicateBlock(t, id);
      nid = r.newId;
      return r.tree;
    });
    window.setTimeout(() => nid && setSelected(nid), 0);
  };
  const shift = (id: string, d: -1 | 1) =>
    setBlocks((t) => {
      const l = locate(t, id);
      if (!l) return t;
      const ni = l[1] + d;
      if (ni < 0) return t;
      return moveBlock(t, id, l[0], d > 0 ? ni + 1 : ni);
    });
  const paste = () => {
    if (clip) addBlock(cloneBlock(clip));
  };
  const setProp = (k: string, v: string) =>
    sel &&
    setBlocks(
      (t) => updateBlock(t, sel.id, (b) => ({ ...b, props: { ...b.props, [k]: v } })),
      `p-${sel.id}-${k}`,
    );
  const setStyle = (k: string, v: string) =>
    sel &&
    setBlocks(
      (t) =>
        updateBlock(t, sel.id, (b) => {
          const s = { ...(b.style ?? {}) };
          if (v === "") delete s[k];
          else s[k] = v;
          return { ...b, style: s };
        }),
      `s-${sel.id}-${k}`,
    );
  const setSettings = (patch: Partial<PageSettings>, key?: string) =>
    hist.set((d) => ({ ...d, settings: { ...d.settings, ...patch } }), key);

  const save = useMutation({
    mutationFn: async (publish?: boolean) => {
      const next = publish === undefined ? doc : { ...doc, published: publish };
      if (onSave) {
        await onSave(next);
        return next;
      }
      const slug = pageSlug(next.slug || next.title);
      const { error } = await supabase
        .from("builder_pages")
        .update({
          title: next.title,
          slug,
          blocks: next.blocks as never,
          settings: next.settings as never,
          published: next.published,
          updated_at: new Date().toISOString(),
        })
        .eq("id", page.id);
      if (error) throw error;
      const revision = await supabase.from("builder_page_revisions").insert({
        page_id: page.id,
        title: next.title,
        blocks: next.blocks as never,
        settings: next.settings as never,
      });
      if (revision.error) throw revision.error;
      return { ...next, slug };
    },
    onSuccess: (next) => {
      hist.set((d) =>
        d.slug === next.slug && d.published === next.published
          ? d
          : { ...d, slug: next.slug, published: next.published },
      );
      setSaved(JSON.stringify(next));
      setLiveSlug(next.slug);
      say(next.published ? "Published — your page is live" : "Saved as draft");
      qc.invalidateQueries({ queryKey: ["admin_builder_pages"] });
      qc.invalidateQueries({ queryKey: ["builder_revisions", page.id] });
      qc.invalidateQueries({ queryKey: ["builder_page"] });
    },
    onError: (e: Error) =>
      say(
        e.message.includes("duplicate")
          ? "Another page already uses that address"
          : onSave
            ? e.message
            : "Could not save. Please try again.",
      ),
  });

  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, []);
  // keyboard shortcuts
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e: KeyboardEvent) => {
    const mod = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();
    if (mod && k === "s") {
      e.preventDefault();
      save.mutate(undefined);
      return;
    }
    if (mod && k === "k") {
      e.preventDefault();
      setFinder((v) => !v);
      return;
    }
    if (isTyping(e.target)) return;
    if (mod && k === "z" && !e.shiftKey) {
      e.preventDefault();
      hist.undo();
    } else if (mod && (k === "y" || (k === "z" && e.shiftKey))) {
      e.preventDefault();
      hist.redo();
    } else if (mod && k === "d" && selected) {
      e.preventDefault();
      dupe(selected);
    } else if (mod && k === "c" && sel) {
      setClip(sel);
      say("Copied");
    } else if (mod && k === "v" && clip) {
      e.preventDefault();
      paste();
    } else if ((k === "delete" || k === "backspace") && selected) {
      e.preventDefault();
      remove(selected);
    } else if (k === "escape") {
      setSelected(null);
      setMenu(null);
      setTab("widgets");
    } else if (k === "?") setShowKeys((v) => !v);
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    const u = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) e.preventDefault();
    };
    window.addEventListener("keydown", h);
    window.addEventListener("beforeunload", u);
    return () => {
      window.removeEventListener("keydown", h);
      window.removeEventListener("beforeunload", u);
    };
  }, []);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  // drag & drop
  const endDrag = () => {
    setDrag(null);
    setTarget(null);
  };
  const doDrop = (t: Target | null) => {
    if (!drag || !t) return endDrag();
    if (drag.kind === "new") addBlock(newBlock(drag.type), t);
    else if (drag.kind === "template") addBlock(sectionTemplates[drag.index]?.make() ?? [], t);
    else {
      setBlocks((tree) => moveBlock(tree, drag.id, t.parent, t.index));
      setSelected(drag.id);
    }
    endDrag();
  };
  const startDrag = (e: DragEvent, d: Drag) => {
    e.dataTransfer.effectAllowed = "copyMove";
    e.dataTransfer.setData("text/plain", "block");
    setDrag(d);
  };

  const css = useMemo(() => treeCss(doc.blocks), [doc.blocks]);
  const width = DEVICE_WIDTH[device];
  const close = () => {
    if (!dirty || confirm("You have unsaved changes. Leave without saving?")) onClose();
  };

  const editorView = (
    <div
      className="visual-editor fixed inset-0 z-[100] flex flex-col bg-editor text-editor-foreground"
      onClick={() => setMenu(null)}
    >
      {/* Top bar */}
      <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-1 border-b border-editor-line bg-editor-panel px-2 py-2 md:flex-nowrap md:gap-2 md:px-3">
        <Button
          variant="ghost"
          onClick={close}
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm hover:bg-editor-line"
          aria-label="Back to pages"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Pages</span>
        </Button>
        <div className="mx-1 hidden h-6 w-px bg-editor-line sm:block" />
        <div className="min-w-0">
          <p className="truncate text-[10px] text-editor-muted">
            MetaEdge Creatives Admin Portal · Website editor
          </p>
          <p className="max-w-40 truncate text-sm font-semibold">{doc.title}</p>
          <p className="truncate text-[11px] text-editor-muted">
            {originalPath ?? `/p/${doc.slug}`} · {doc.published ? "Published" : "Draft"}
            {dirty ? " · Unsaved changes" : ""}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          title={panelOpen ? "Collapse elements panel" : "Expand elements panel"}
          aria-label={panelOpen ? "Collapse elements panel" : "Expand elements panel"}
          onClick={() => setPanelOpen(!panelOpen)}
          className="hover:bg-editor-line"
        >
          {panelOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
        </Button>
        <div className="mx-auto flex items-center gap-1 rounded-xl bg-editor p-1">
          {(
            [
              ["desktop", Monitor],
              ["tablet", Tablet],
              ["mobile", Smartphone],
            ] as const
          ).map(([d, I]) => (
            <Button
              variant="ghost"
              key={d}
              aria-label={`${d} preview`}
              title={`${d} preview`}
              onClick={() => setDevice(d)}
              className={`rounded-lg p-2 ${device === d ? "bg-primary text-primary-foreground" : "text-editor-muted hover:text-editor-foreground"}`}
            >
              <I className="h-4 w-4" />
            </Button>
          ))}
        </div>
        <Button
          variant="ghost"
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
          disabled={!hist.canUndo}
          onClick={hist.undo}
          className="rounded-lg p-2 hover:bg-editor-line disabled:opacity-30"
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          aria-label="Redo"
          title="Redo (Ctrl+Shift+Z)"
          disabled={!hist.canRedo}
          onClick={hist.redo}
          className="rounded-lg p-2 hover:bg-editor-line disabled:opacity-30"
        >
          <Redo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          aria-label="Keyboard shortcuts"
          title="Shortcuts (?)"
          onClick={(e) => {
            e.stopPropagation();
            setShowKeys((v) => !v);
          }}
          className="hidden rounded-lg p-2 hover:bg-editor-line md:block"
        >
          <Keyboard className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          title="Finder"
          aria-label="Finder"
          onClick={() => setFinder(true)}
        >
          <Search />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          title="Export layout"
          aria-label="Export layout"
          onClick={() => {
            const blob = new Blob(
              [
                JSON.stringify(
                  { title: doc.title, blocks: doc.blocks, settings: doc.settings },
                  null,
                  2,
                ),
              ],
              { type: "application/json" },
            );
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${doc.slug}-layout.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          <Download />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          title="Import layout"
          aria-label="Import layout"
          onClick={() => importInput.current?.click()}
        >
          <Upload />
        </Button>
        <input
          ref={importInput}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const layout = parseLayoutImport(await file.text());
              addBlock(layout.blocks);
              say("Layout inserted");
            } catch (err) {
              say(err instanceof Error ? err.message : "Invalid layout file");
            }
            e.target.value = "";
          }}
        />
        <Button
          variant="ghost"
          size="icon"
          title="Canvas preview"
          aria-label="Canvas preview"
          onClick={() => setPreview((v) => !v)}
        >
          <Eye />
        </Button>
        <a
          href={originalPath ?? `/p/${liveSlug}`}
          target="_blank"
          rel="noreferrer"
          title="Preview saved page"
          className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm hover:bg-editor-line md:flex"
        >
          <Eye className="h-4 w-4" />
          Preview
        </a>
        <Button
          variant="ghost"
          onClick={() => save.mutate(false)}
          disabled={save.isPending}
          className="hidden rounded-lg border border-editor-line px-3 py-2 text-sm font-medium hover:bg-editor-line sm:block"
        >
          Save draft
        </Button>
        <Button
          variant="ghost"
          onClick={() => save.mutate(true)}
          disabled={save.isPending}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:brightness-110 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {save.isPending ? "Saving…" : doc.published ? "Update" : "Publish"}
        </Button>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Left rail */}
        <nav
          className={`${preview ? "hidden" : "flex"} w-14 shrink-0 flex-col items-center gap-1 border-r border-editor-line bg-editor-panel py-3`}
        >
          {(
            [
              ["widgets", LayoutGrid, "Widgets"],
              ["navigator", Layers, "Navigator"],
              ["templates", LayoutTemplate, "Templates"],
              ["settings", Settings2, "Page settings"],
              ["revisions", History, "Revisions"],
            ] as const
          ).map(([t, I, l]) => (
            <Button
              variant="ghost"
              key={t}
              aria-label={l}
              title={l}
              onClick={() => setTab(t)}
              className={`grid h-10 w-10 place-items-center rounded-xl ${tab === t || (t === "widgets" && tab === "edit" && !sel) ? "bg-primary text-primary-foreground" : "text-editor-muted hover:bg-editor-line hover:text-editor-foreground"}`}
            >
              <I className="h-[18px] w-[18px]" />
            </Button>
          ))}
        </nav>

        {/* Panel */}
        <aside
          className={`${preview || !panelOpen ? "hidden" : "flex"} w-[calc(100%-56px)] shrink-0 flex-col border-r border-editor-line bg-editor-panel md:w-[290px] xl:w-[330px]`}
        >
          {tab === "edit" && sel ? (
            <EditPanel
              block={sel}
              editTab={editTab}
              setEditTab={setEditTab}
              device={device}
              setDevice={setDevice}
              setProp={setProp}
              setStyle={setStyle}
              globals={doc.settings.colors}
              onBack={() => {
                setSelected(null);
                setTab("widgets");
              }}
            />
          ) : tab === "navigator" ? (
            <Navigator
              blocks={doc.blocks}
              selected={selected}
              onSelect={select}
              onRemove={remove}
              onMove={shift}
              onHide={(id) =>
                setBlocks((tree) =>
                  updateBlock(tree, id, (b) => ({
                    ...b,
                    style: {
                      ...b.style,
                      hideDesktop: b.style?.["hideDesktop"] === "yes" ? "" : "yes",
                      hideTablet: b.style?.["hideDesktop"] === "yes" ? "" : "yes",
                      hideMobile: b.style?.["hideDesktop"] === "yes" ? "" : "yes",
                    },
                  })),
                )
              }
            />
          ) : tab === "templates" ? (
            <TemplatesPanel
              saved={siteConfig?.savedSections ?? []}
              onSavedAdd={(blocks) => addBlock(blocks.map(cloneBlock))}
              onAdd={(i) => addBlock(sectionTemplates[i]?.make() ?? [])}
              onDragStart={(e, i) => startDrag(e, { kind: "template", index: i })}
              onDragEnd={endDrag}
            />
          ) : tab === "settings" ? (
            <SettingsPanel
              doc={doc}
              originalPath={originalPath}
              set={(patch, key) => hist.set((d) => ({ ...d, ...patch }), key)}
              setSettings={setSettings}
            />
          ) : tab === "revisions" ? (
            <Revisions
              pageId={page.id}
              onRestore={(r) => {
                hist.set((d) => ({ ...d, blocks: r.blocks, settings: r.settings, title: r.title }));
                say("Version restored — save to keep it");
              }}
            />
          ) : (
            <WidgetsPanel
              onAdd={(t) => addBlock(newBlock(t))}
              onDragStart={(e, t) => startDrag(e, { kind: "new", type: t })}
              onDragEnd={endDrag}
            />
          )}
        </aside>

        {/* Canvas */}
        <main
          className={`${!preview && panelOpen ? "hidden md:block" : "block"} min-w-0 flex-1 overflow-auto bg-editor p-3 md:p-6`}
          onClick={() => {
            setSelected(null);
            if (tab === "edit") setTab("widgets");
          }}
        >
          <div
            className="mx-auto overflow-hidden rounded-2xl bg-background text-foreground shadow-2xl ring-1 ring-black/40 transition-[max-width] duration-300"
            style={{ maxWidth: width ?? 1400 }}
          >
            <div className="flex h-8 items-center gap-1.5 border-b border-border bg-muted/70 px-3">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-3 truncate text-[11px] text-muted-foreground">
                metaedgecreatives.com{originalPath ?? `/p/${doc.slug}`} · {device}
                {width ? ` ${width}px` : ""}
              </span>
            </div>
            <div
              className="bld-page min-h-[70vh] p-4 md:p-6"
              style={pageVars({
                ...doc.settings,
                colors: {
                  primary: siteConfig?.styles.primary || undefined,
                  text: siteConfig?.styles.text || undefined,
                  ...doc.settings.colors,
                },
              })}
              onClickCapture={(e) => {
                if ((e.target as HTMLElement).closest("a")) e.preventDefault();
              }}
              onSubmitCapture={(e) => e.preventDefault()}
              onDragOver={(e) => {
                if (drag) {
                  e.preventDefault();
                  if (!target) setTarget({ parent: null, index: doc.blocks.length });
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                doDrop(target ?? { parent: null, index: doc.blocks.length });
              }}
            >
              <style dangerouslySetInnerHTML={{ __html: css }} />
              <Tree
                blocks={doc.blocks}
                parent={null}
                ctx={{
                  selected: preview ? null : selected,
                  hover: preview ? null : hover,
                  setHover: preview ? () => {} : setHover,
                  select: preview ? () => {} : select,
                  drag,
                  target,
                  setTarget,
                  startDrag,
                  endDrag,
                  doDrop,
                  remove,
                  dupe,
                  shift,
                  setMenu,
                  gap: Number(doc.settings.gap ?? 40),
                }}
              />
              {doc.blocks.length === 0 && (
                <div
                  className={`grid place-items-center rounded-3xl border-2 border-dashed py-24 text-center ${drag ? "border-primary bg-primary/5" : "border-border"}`}
                >
                  <div>
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Plus className="h-6 w-6" />
                    </span>
                    <p className="mt-4 font-semibold">Drag a widget or template here</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      or click any widget on the left to add it
                    </p>
                    <Button
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTab("templates");
                      }}
                      className="mt-4 rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background"
                    >
                      Browse templates
                    </Button>
                  </div>
                </div>
              )}
              {drag && doc.blocks.length > 0 && (
                <div
                  className={`mt-4 rounded-2xl border-2 border-dashed py-6 text-center text-sm ${target?.parent === null && target.index === doc.blocks.length && !target.id ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setTarget({ parent: null, index: doc.blocks.length });
                  }}
                >
                  Drop at the end of the page
                </div>
              )}
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-editor-muted">
            {countBlocks(doc.blocks)} elements · Right-click an element for more actions · Press ?
            for shortcuts
          </p>
        </main>
      </div>

      {finder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Finder"
          className="fixed inset-0 z-[120] grid place-items-start bg-editor/90 p-4 pt-24"
          onClick={() => setFinder(false)}
        >
          <div
            className="mx-auto w-full max-w-xl rounded-lg border border-editor-line bg-editor-panel p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex gap-2">
              <Search className="h-5 w-5 text-editor-muted" />
              <input
                autoFocus
                aria-label="Find page or setting"
                className="min-w-0 flex-1 bg-transparent outline-hidden"
                placeholder="Find page or setting…"
                value={finderQuery}
                onChange={(e) => setFinderQuery(e.target.value)}
              />
              <Button
                size="icon"
                variant="ghost"
                aria-label="Close finder"
                onClick={() => setFinder(false)}
              >
                <X />
              </Button>
            </div>
            <div className="max-h-80 space-y-1 overflow-auto">
              {[
                ["Widgets", "widgets"],
                ["Navigator", "navigator"],
                ["Templates", "templates"],
                ["Page settings", "settings"],
                ["Revision history", "revisions"],
              ]
                .filter(([label]) => label?.toLowerCase().includes(finderQuery.toLowerCase()))
                .map(([label, t]) => (
                  <Button
                    key={t}
                    variant="ghost"
                    className="w-full justify-start"
                    onClick={() => {
                      setTab(t as Tab);
                      setPreview(false);
                      setFinder(false);
                    }}
                  >
                    {label}
                  </Button>
                ))}
              {catalog
                .filter((p) => p.title.toLowerCase().includes(finderQuery.toLowerCase()))
                .slice(0, 15)
                .map((p) => (
                  <Button key={p.path} variant="ghost" className="w-full justify-between" asChild>
                    <a href={p.path} target="_blank" rel="noreferrer">
                      {p.title}
                      <Eye className="h-4 w-4" />
                    </a>
                  </Button>
                ))}
            </div>
          </div>
        </div>
      )}
      {menu && (
        <div
          className="fixed z-[90] w-52 overflow-hidden rounded-xl border border-editor-line bg-editor-panel py-1 text-sm shadow-2xl"
          style={{
            left: Math.min(menu.x, window.innerWidth - 220),
            top: Math.min(menu.y, window.innerHeight - 300),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {(
            [
              ["Edit", Paintbrush, () => select(menu.id)],
              ["Duplicate", Copy, () => dupe(menu.id)],
              ["Save as template", Save, () => void saveSection(menu.id)],
              [
                "Copy",
                Copy,
                () => {
                  const b = findBlock(doc.blocks, menu.id);
                  if (b) {
                    setClip(b);
                    say("Copied");
                  }
                },
              ],
              [
                "Paste after",
                ClipboardPaste,
                () => {
                  if (clip) {
                    const l = locate(doc.blocks, menu.id);
                    if (l) addBlock(cloneBlock(clip), { parent: l[0], index: l[1] + 1 });
                  }
                },
              ],
              [
                "Copy style",
                Paintbrush,
                () => {
                  const b = findBlock(doc.blocks, menu.id);
                  if (b) {
                    setStyleClip({ ...(b.style ?? {}) });
                    say("Style copied");
                  }
                },
              ],
              [
                "Paste style",
                Paintbrush,
                () => {
                  if (styleClip)
                    setBlocks((t) =>
                      updateBlock(t, menu.id, (b) => ({ ...b, style: { ...styleClip } })),
                    );
                },
              ],
              ["Move up", ChevronUp, () => shift(menu.id, -1)],
              ["Move down", ChevronDown, () => shift(menu.id, 1)],
              ["Delete", Trash2, () => remove(menu.id)],
            ] as const
          ).map(([l, I, fn]) => (
            <Button
              variant="ghost"
              key={l}
              disabled={(l === "Paste after" && !clip) || (l === "Paste style" && !styleClip)}
              onClick={() => {
                fn();
                setMenu(null);
              }}
              className={`flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-editor-line disabled:opacity-30 ${l === "Delete" ? "text-red-400" : ""}`}
            >
              <I className="h-4 w-4" />
              {l}
            </Button>
          ))}
        </div>
      )}
      {showKeys && (
        <div
          className="fixed right-4 bottom-4 z-[90] w-72 rounded-2xl border border-editor-line bg-editor-panel p-4 text-sm shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-2 flex items-center justify-between font-semibold">
            Keyboard shortcuts
            <Button variant="ghost" aria-label="Close shortcuts" onClick={() => setShowKeys(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          {[
            ["Ctrl + S", "Save"],
            ["Ctrl + Z", "Undo"],
            ["Ctrl + Shift + Z", "Redo"],
            ["Ctrl + D", "Duplicate"],
            ["Ctrl + C / V", "Copy / paste"],
            ["Delete", "Remove element"],
            ["Esc", "Deselect"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between py-1 text-editor-muted">
              <kbd className="rounded bg-editor px-1.5 font-mono text-xs text-editor-foreground">
                {k}
              </kbd>
              {v}
            </div>
          ))}
        </div>
      )}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[95] flex -translate-x-1/2 items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background shadow-xl">
          <Check className="h-4 w-4" />
          {toast}
        </div>
      )}
    </div>
  );
  return typeof document === "undefined" ? null : createPortal(editorView, document.body);
}

type Ctx = {
  selected: string | null;
  hover: string | null;
  setHover: (id: string | null) => void;
  select: (id: string | null) => void;
  drag: Drag | null;
  target: Target | null;
  setTarget: (t: Target | null) => void;
  startDrag: (e: DragEvent, d: Drag) => void;
  endDrag: () => void;
  doDrop: (t: Target | null) => void;
  remove: (id: string) => void;
  dupe: (id: string) => void;
  shift: (id: string, d: -1 | 1) => void;
  setMenu: (m: { x: number; y: number; id: string } | null) => void;
  gap: number;
};

function Tree({
  blocks,
  parent,
  ctx,
  horizontal,
}: {
  blocks: Block[];
  parent: string | null;
  ctx: Ctx;
  horizontal?: boolean;
}) {
  const items = blocks.map((b, i) => (
    <Item key={b.id} block={b} index={i} parent={parent} ctx={ctx} horizontal={!!horizontal} />
  ));
  if (parent !== null) return <>{items}</>;
  return (
    <div className="bld-root flex flex-col" style={{ gap: ctx.gap }}>
      {items}
    </div>
  );
}

function Item({
  block,
  index,
  parent,
  ctx,
  horizontal,
}: {
  block: Block;
  index: number;
  parent: string | null;
  ctx: Ctx;
  horizontal: boolean;
}) {
  const isSel = ctx.selected === block.id,
    isHover = ctx.hover === block.id && !isSel;
  const isContainer = block.type === "container";
  const tgt = ctx.target?.id === block.id ? ctx.target.edge : undefined;
  const line =
    tgt === "top"
      ? "-top-1 inset-x-0 h-1"
      : tgt === "bottom"
        ? "-bottom-1 inset-x-0 h-1"
        : tgt === "left"
          ? "-left-1 inset-y-0 w-1"
          : tgt === "right"
            ? "-right-1 inset-y-0 w-1"
            : "";
  const childHorizontal =
    isContainer &&
    (block.props["direction"] === "row" ||
      (block.props["direction"] !== "column" && Number(block.props["columns"] || 1) > 1));

  const renderChildren = (b: Block): ReactNode => (
    <>
      <Tree blocks={b.children ?? []} parent={b.id} ctx={ctx} horizontal={childHorizontal} />
      {(b.children?.length ?? 0) === 0 ? (
        <div
          style={{ gridColumn: "1 / -1" }}
          className={`grid min-h-24 place-items-center rounded-2xl border-2 border-dashed text-sm ${ctx.target?.parent === b.id ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            ctx.setTarget({ parent: b.id, index: 0 });
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            ctx.doDrop({ parent: b.id, index: 0 });
          }}
        >
          <span className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Drop widgets here
          </span>
        </div>
      ) : ctx.drag ? (
        <div
          style={{ gridColumn: "1 / -1" }}
          className={`rounded-xl border border-dashed py-2 text-center text-xs ${ctx.target?.parent === b.id && !ctx.target.id ? "border-primary bg-primary/10 text-primary" : "border-border/80 text-muted-foreground"}`}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            ctx.setTarget({ parent: b.id, index: b.children?.length ?? 0 });
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            ctx.doDrop({ parent: b.id, index: b.children?.length ?? 0 });
          }}
        >
          Add to this container
        </div>
      ) : null}
    </>
  );

  return (
    <div
      data-testid={`el-${block.type}`}
      className={`group/el relative rounded-md outline-offset-2 ${isSel ? "outline-2 outline-primary outline" : isHover ? "outline-1 outline-dashed outline-primary/70" : ""} ${isContainer ? "min-h-8" : ""} ${ctx.drag?.kind === "move" && ctx.drag.id === block.id ? "opacity-40" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        ctx.select(block.id);
      }}
      onMouseOver={(e) => {
        e.stopPropagation();
        ctx.setHover(block.id);
      }}
      onMouseLeave={() => ctx.setHover(null)}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        ctx.select(block.id);
        ctx.setMenu({ x: e.clientX, y: e.clientY, id: block.id });
      }}
      onDragOver={(e) => {
        if (!ctx.drag) return;
        e.preventDefault();
        e.stopPropagation();
        const r = e.currentTarget.getBoundingClientRect();
        const before = horizontal
          ? e.clientX < r.left + r.width / 2
          : e.clientY < r.top + r.height / 2;
        ctx.setTarget({
          parent,
          index: before ? index : index + 1,
          id: block.id,
          edge: horizontal ? (before ? "left" : "right") : before ? "top" : "bottom",
        });
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        ctx.doDrop(ctx.target);
      }}
    >
      {(isSel || isHover) && (
        <div
          className={`absolute ${isContainer ? "-top-7 left-0" : "-top-7 right-0"} z-20 flex items-center gap-0.5 rounded-t-lg ${isContainer ? "bg-sky-600" : "bg-primary"} px-1 py-0.5 text-[11px] font-medium text-primary-foreground shadow`}
          onClick={(e) => e.stopPropagation()}
        >
          <span
            draggable
            onDragStart={(e) => {
              e.stopPropagation();
              ctx.startDrag(e, { kind: "move", id: block.id });
            }}
            onDragEnd={ctx.endDrag}
            className="flex cursor-grab items-center gap-1 px-1"
            title="Drag to move"
          >
            <GripVertical className="h-3.5 w-3.5" />
            {labelOf(block)}
          </span>
          <Button
            variant="ghost"
            aria-label="Move up"
            title="Move up"
            onClick={() => ctx.shift(block.id, -1)}
            className="rounded p-0.5 hover:bg-black/20"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            aria-label="Move down"
            title="Move down"
            onClick={() => ctx.shift(block.id, 1)}
            className="rounded p-0.5 hover:bg-black/20"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            aria-label="Duplicate"
            title="Duplicate"
            onClick={() => ctx.dupe(block.id)}
            className="rounded p-0.5 hover:bg-black/20"
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            aria-label="Delete"
            title="Delete"
            onClick={() => ctx.remove(block.id)}
            className="rounded p-0.5 hover:bg-black/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
      {line && (
        <span
          className={`pointer-events-none absolute z-30 rounded-full bg-primary shadow-[0_0_0_3px_hsl(var(--primary)/.25)] ${line}`}
        />
      )}
      <BlockNode block={block} renderChildren={renderChildren} />
    </div>
  );
}

function PanelHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex h-12 shrink-0 items-center justify-between border-b border-editor-line px-4">
      <p className="text-sm font-semibold">{title}</p>
      {children}
    </div>
  );
}

function WidgetsPanel({
  onAdd,
  onDragStart,
  onDragEnd,
}: {
  onAdd: (t: BlockType) => void;
  onDragStart: (e: DragEvent, t: BlockType) => void;
  onDragEnd: () => void;
}) {
  const [q, setQ] = useState("");
  const [openCats, setOpenCats] = useState<Record<string, boolean>>({});
  const types = (Object.keys(blockCatalog) as BlockType[]).filter((t) =>
    blockCatalog[t].label.toLowerCase().includes(q.toLowerCase()),
  );
  const toggleCat = (c: string) => setOpenCats((prev) => ({ ...prev, [c]: prev[c] === false }));
  return (
    <>
      <PanelHead title="Elements" />
      <div className="border-b border-editor-line/70 p-3">
        <label className="flex items-center gap-2 rounded-xl border border-editor-line bg-editor px-3 transition focus-within:border-primary">
          <Search className="h-4 w-4 text-editor-muted" />
          <input
            aria-label="Search elements"
            placeholder="Search elements..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full bg-transparent py-2 text-sm text-editor-foreground placeholder:text-editor-muted outline-hidden"
          />
        </label>
      </div>
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3 pb-6">
        {CATS.map((c) => {
          const list = types.filter((t) => blockCatalog[t].category === c);
          if (!list.length) return null;
          const isOpen = q.trim().length > 0 || openCats[c] !== false;
          return (
            <div key={c} className="overflow-hidden rounded-xl border border-editor-line/80 bg-editor/40">
              <button
                type="button"
                onClick={() => toggleCat(c)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between px-3 py-2.5 text-left text-[11px] font-semibold tracking-wider text-editor-muted uppercase transition hover:bg-editor-line/40 hover:text-editor-foreground"
              >
                <span>{c}</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-0" : "-rotate-90"}`} />
              </button>
              {isOpen && (
                <div className="grid grid-cols-2 gap-2 border-t border-editor-line/60 p-2.5">
                  {list.map((t) => (
                    <Button
                      variant="ghost"
                      key={t}
                      draggable
                      onDragStart={(e) => onDragStart(e, t)}
                      onDragEnd={onDragEnd}
                      onClick={() => onAdd(t)}
                      title={`Drag or click to add ${blockCatalog[t].label}`}
                      className="group flex h-20 cursor-grab flex-col items-center justify-center gap-2 rounded-xl border border-editor-line/80 bg-editor-panel/90 px-2 py-2.5 text-center text-[11px] font-medium leading-tight text-editor-foreground transition hover:-translate-y-0.5 hover:border-primary hover:bg-editor active:cursor-grabbing"
                    >
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-editor text-editor-muted transition group-hover:bg-primary/15 group-hover:text-primary">
                        <WidgetIcon name={blockCatalog[t].icon} className="h-4 w-4" />
                      </span>
                      <span className="line-clamp-1">{blockCatalog[t].label}</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

function EditPanel({
  block,
  editTab,
  setEditTab,
  device,
  setDevice,
  setProp,
  setStyle,
  globals,
  onBack,
}: {
  block: Block;
  editTab: "content" | "style" | "advanced";
  setEditTab: (t: "content" | "style" | "advanced") => void;
  device: Device;
  setDevice: (d: Device) => void;
  setProp: (k: string, v: string) => void;
  setStyle: (k: string, v: string) => void;
  globals?: PageSettings["colors"];
  onBack: () => void;
}) {
  const cat = blockCatalog[block.type];
  const [open, setOpen] = useState<string>("");
  const suffix = device === "desktop" ? "" : `_${device}`;
  const groups = editTab === "style" ? STYLE_GROUPS : ADVANCED_GROUPS;
  return (
    <>
      <PanelHead title={`Edit ${cat.label}`}>
        <Button
          variant="ghost"
          onClick={onBack}
          aria-label="Back to widgets"
          title="Back to widgets"
          className="rounded-lg p-1.5 hover:bg-editor-line"
        >
          <LayoutGrid className="h-4 w-4" />
        </Button>
      </PanelHead>
      <div className="grid grid-cols-3 border-b border-editor-line text-xs font-semibold">
        {(["content", "style", "advanced"] as const).map((t) => (
          <Button
            variant="ghost"
            key={t}
            onClick={() => setEditTab(t)}
            className={`border-b-2 py-2.5 capitalize ${editTab === t ? "border-primary text-editor-foreground" : "border-transparent text-editor-muted"}`}
          >
            {t}
          </Button>
        ))}
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {editTab === "content" ? (
          <>
            {cat.fields.map((f) => (
              <label key={f.key} className="grid gap-1.5 text-xs font-medium text-editor-muted">
                {f.label}
                <FieldInput
                  f={f}
                  value={block.props[f.key] ?? ""}
                  onChange={(v) => setProp(f.key, v)}
                  globals={globals}
                />
                {f.help && <span className="text-[11px] font-normal opacity-70">{f.help}</span>}
              </label>
            ))}
            <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
              Name in Navigator
              <input
                className={inputCls}
                value={block.props["_name"] ?? ""}
                placeholder={cat.label}
                onChange={(e) => setProp("_name", e.target.value)}
              />
            </label>
          </>
        ) : (
          groups.map((g) => {
            const isOpen = open === g.title || (open === "" && g === groups[0]);
            return (
              <div key={g.title} className="overflow-hidden rounded-xl border border-editor-line">
                <Button
                  variant="ghost"
                  onClick={() => setOpen(isOpen ? "-" : g.title)}
                  className="flex w-full items-center justify-between bg-editor px-3 py-2.5 text-xs font-semibold"
                >
                  <span className="flex items-center gap-2">
                    {g.title}
                    {g.responsive && (
                      <span className="flex items-center gap-1 rounded bg-editor-line px-1.5 py-0.5 text-[10px] font-normal text-editor-muted">
                        {device === "desktop" ? (
                          <Monitor className="h-3 w-3" />
                        ) : device === "tablet" ? (
                          <Tablet className="h-3 w-3" />
                        ) : (
                          <Smartphone className="h-3 w-3" />
                        )}
                        {device}
                      </span>
                    )}
                  </span>
                  <ChevronRight className={`h-4 w-4 transition ${isOpen ? "rotate-90" : ""}`} />
                </Button>
                {isOpen && (
                  <div className="space-y-3 p-3">
                    {g.responsive && (
                      <div className="flex gap-1 rounded-lg bg-editor p-1">
                        {(["desktop", "tablet", "mobile"] as const).map((d) => (
                          <Button
                            variant="ghost"
                            key={d}
                            onClick={() => setDevice(d)}
                            className={`flex-1 rounded-md py-1 text-[11px] capitalize ${device === d ? "bg-primary text-primary-foreground" : "text-editor-muted"}`}
                          >
                            {d}
                          </Button>
                        ))}
                      </div>
                    )}
                    {g.fields.map((f) => {
                      const key = g.responsive ? f.key + suffix : f.key;
                      return (
                        <label
                          key={f.key}
                          className="grid gap-1.5 text-xs font-medium text-editor-muted"
                        >
                          {f.label}
                          <FieldInput
                            f={f}
                            value={block.style?.[key] ?? ""}
                            onChange={(v) => setStyle(key, v)}
                            globals={globals}
                          />
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </>
  );
}

function Navigator({
  blocks,
  selected,
  onSelect,
  onRemove,
  onMove,
  onHide,
}: {
  onMove: (id: string, d: -1 | 1) => void;
  onHide: (id: string) => void;
  blocks: Block[];
  selected: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const render = (list: Block[], depth: number): ReactNode =>
    list.map((b) => (
      <div key={b.id}>
        <div
          className={`group flex items-center gap-1.5 rounded-lg py-1.5 pr-2 text-[13px] ${selected === b.id ? "bg-primary text-primary-foreground" : "hover:bg-editor-line"}`}
          style={{ paddingLeft: 8 + depth * 14 }}
        >
          {b.children ? (
            <Button
              variant="ghost"
              aria-label="Toggle"
              onClick={() => setClosed((c) => ({ ...c, [b.id]: !c[b.id] }))}
            >
              <ChevronRight
                className={`h-3.5 w-3.5 transition ${closed[b.id] ? "" : "rotate-90"}`}
              />
            </Button>
          ) : (
            <span className="w-3.5" />
          )}
          <WidgetIcon name={blockCatalog[b.type].icon} className="h-3.5 w-3.5 opacity-70" />
          <Button
            variant="ghost"
            onClick={() => onSelect(b.id)}
            className="min-w-0 flex-1 truncate text-left"
          >
            {labelOf(b)}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            aria-label={`Move ${labelOf(b)} up`}
            onClick={() => onMove(b.id, -1)}
          >
            <ChevronUp />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            aria-label={`Move ${labelOf(b)} down`}
            onClick={() => onMove(b.id, 1)}
          >
            <ChevronDown />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            aria-label={`Toggle ${labelOf(b)} visibility`}
            onClick={() => onHide(b.id)}
          >
            <Eye />
          </Button>
          {(b.style?.["hideDesktop"] || b.style?.["hideTablet"] || b.style?.["hideMobile"]) && (
            <Eye className="h-3 w-3 opacity-50" />
          )}
          <Button
            variant="ghost"
            aria-label={`Delete ${labelOf(b)}`}
            onClick={() => onRemove(b.id)}
            className="opacity-0 group-hover:opacity-70"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
        {b.children && !closed[b.id] && render(b.children, depth + 1)}
      </div>
    ));
  return (
    <>
      <PanelHead title="Navigator" />
      <div className="flex-1 overflow-y-auto p-2">
        {blocks.length ? (
          render(blocks, 0)
        ) : (
          <p className="p-4 text-sm text-editor-muted">The page is empty.</p>
        )}
      </div>
    </>
  );
}

function TemplatesPanel({
  onAdd,
  onDragStart,
  onDragEnd,
  saved,
  onSavedAdd,
}: {
  saved: WebsiteConfig["savedSections"];
  onSavedAdd: (blocks: Block[]) => void;
  onAdd: (i: number) => void;
  onDragStart: (e: DragEvent, i: number) => void;
  onDragEnd: () => void;
}) {
  const groups = Array.from(new Set(sectionTemplates.map((t) => t.group)));
  return (
    <>
      <PanelHead title="Section templates" />
      <div className="flex-1 overflow-y-auto p-3">
        {saved.length > 0 && (
          <div className="mb-5">
            <p className="mb-2 text-xs font-semibold text-editor-muted">Saved sections</p>
            {saved.map((t) => (
              <Button
                key={t.id}
                variant="ghost"
                className="mb-2 h-auto w-full justify-start whitespace-normal border border-editor-line p-3 text-left"
                onClick={() => onSavedAdd(t.blocks)}
              >
                <LayoutTemplate />
                {t.name}
              </Button>
            ))}
          </div>
        )}
        {groups.map((g) => (
          <div key={g} className="mb-4">
            <p className="mb-2 px-1 text-[11px] font-semibold tracking-wider text-editor-muted uppercase">
              {g}
            </p>
            {sectionTemplates.map((t, i) =>
              t.group !== g ? null : (
                <Button
                  variant="ghost"
                  key={t.name}
                  draggable
                  onDragStart={(e) => onDragStart(e, i)}
                  onDragEnd={onDragEnd}
                  onClick={() => onAdd(i)}
                  className="mb-2 flex w-full cursor-grab items-center gap-3 rounded-xl border border-editor-line bg-editor p-3 text-left text-sm hover:border-primary"
                >
                  <span className="grid h-10 w-14 shrink-0 place-items-center rounded-lg bg-linear-to-br from-primary/40 to-primary/10">
                    <LayoutTemplate className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{t.name}</span>
                    <span className="text-[11px] text-editor-muted">Click or drag to insert</span>
                  </span>
                </Button>
              ),
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function SettingsPanel({
  doc,
  set,
  setSettings,
  originalPath,
}: {
  originalPath?: string;
  doc: Doc;
  set: (p: Partial<Doc>, key?: string) => void;
  setSettings: (p: Partial<PageSettings>, key?: string) => void;
}) {
  const s = doc.settings;
  const c = s.colors ?? {};
  const L = ({ label, children }: { label: string; children: ReactNode }) => (
    <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
      {label}
      {children}
    </label>
  );
  return (
    <>
      <PanelHead title="Page settings" />
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <L label="Page title">
          <input
            className={inputCls}
            value={doc.title}
            onChange={(e) => set({ title: e.target.value }, "title")}
          />
        </L>
        <L label={originalPath ? "Original page address" : "Page address (/p/…)"}>
          <input
            disabled={!!originalPath}
            className={inputCls}
            value={originalPath ?? doc.slug}
            onChange={(e) => set({ slug: pageSlug(e.target.value) }, "slug")}
          />
        </L>
        <label className="flex items-center justify-between rounded-xl border border-editor-line bg-editor px-3 py-2.5 text-sm">
          Published (visible to visitors)
          <input
            type="checkbox"
            checked={doc.published}
            onChange={(e) => set({ published: e.target.checked })}
            className="h-4 w-4 accent-[hsl(var(--primary))]"
          />
        </label>
        <p className="pt-2 text-[11px] font-semibold tracking-wider text-editor-muted uppercase">
          SEO
        </p>
        <L label="SEO title">
          <input
            className={inputCls}
            value={s.seoTitle ?? ""}
            placeholder={doc.title}
            onChange={(e) => setSettings({ seoTitle: e.target.value }, "seoTitle")}
          />
        </L>
        <L label="Meta description">
          <textarea
            className={`${inputCls} min-h-20`}
            value={s.seoDescription ?? ""}
            onChange={(e) => setSettings({ seoDescription: e.target.value }, "seoDesc")}
          />
        </L>
        <div className="rounded-xl border border-editor-line bg-editor p-3 text-xs">
          <p className="truncate text-sky-400">{s.seoTitle || doc.title}</p>
          <p className="truncate text-emerald-500">
            metaedgecreatives.com{originalPath ?? `/p/${doc.slug}`}
          </p>
          <p className="mt-1 line-clamp-2 text-editor-muted">
            {s.seoDescription || "Add a meta description to control how this page looks in Google."}
          </p>
        </div>
        <p className="pt-2 text-[11px] font-semibold tracking-wider text-editor-muted uppercase">
          Layout
        </p>
        <L label="Content width">
          <select
            className={inputCls}
            value={s.contentWidth ?? "boxed"}
            onChange={(e) => setSettings({ contentWidth: e.target.value as "boxed" | "full" })}
          >
            <option value="boxed">Boxed</option>
            <option value="full">Full width</option>
          </select>
        </L>
        <L label="Boxed max width (px)">
          <input
            type="number"
            className={inputCls}
            value={s.maxWidth ?? "1200"}
            onChange={(e) => setSettings({ maxWidth: e.target.value }, "maxw")}
          />
        </L>
        <L label="Space between sections (px)">
          <input
            type="number"
            className={inputCls}
            value={s.gap ?? "40"}
            onChange={(e) => setSettings({ gap: e.target.value }, "gap")}
          />
        </L>
        <L label="Page background">
          <FieldInput
            f={{ key: "bg", label: "", kind: "color" }}
            value={s.background ?? ""}
            onChange={(v) => setSettings({ background: v }, "bg")}
          />
        </L>
        <L label="Page font">
          <select
            className={inputCls}
            value={s.font ?? ""}
            onChange={(e) =>
              setSettings({ font: (e.target.value || undefined) as PageSettings["font"] })
            }
          >
            <option value="">Site default</option>
            <option value="sans">Sans</option>
            <option value="serif">Serif</option>
            <option value="mono">Mono</option>
          </select>
        </L>
        <p className="pt-2 text-[11px] font-semibold tracking-wider text-editor-muted uppercase">
          Global colors
        </p>
        <p className="-mt-2 text-[11px] text-editor-muted">
          Pick these from any color control. Changing one updates every element that uses it.
        </p>
        {(["primary", "secondary", "text", "accent"] as const).map((k) => (
          <L key={k} label={k.charAt(0).toUpperCase() + k.slice(1)}>
            <FieldInput
              f={{ key: k, label: k, kind: "color" }}
              value={c[k] ?? ""}
              onChange={(v) => setSettings({ colors: { ...c, [k]: v } }, `g-${k}`)}
            />
          </L>
        ))}
      </div>
    </>
  );
}

function Revisions({
  pageId,
  onRestore,
}: {
  pageId: string;
  onRestore: (r: { blocks: Block[]; settings: PageSettings; title: string }) => void;
}) {
  const q = useQuery({
    queryKey: ["builder_revisions", pageId],
    enabled: !!pageId,
    queryFn: async () =>
      ((
        await supabase
          .from("builder_page_revisions")
          .select("id, title, blocks, settings, created_at")
          .eq("page_id", pageId)
          .order("created_at", { ascending: false })
          .limit(40)
      ).data ?? []) as unknown as {
        id: string;
        title: string;
        blocks: Block[];
        settings: PageSettings;
        created_at: string;
      }[],
  });
  return (
    <>
      <PanelHead title="Revision history" />
      <div className="flex-1 overflow-y-auto p-3">
        {(!pageId || q.data?.length === 0) && (
          <p className="p-3 text-sm text-editor-muted">
            Every time you save or publish, a version is stored here so you can go back.
          </p>
        )}
        {q.data?.map((r, i) => (
          <div key={r.id} className="mb-2 rounded-xl border border-editor-line bg-editor p-3">
            <p className="text-sm font-medium">
              {i === 0
                ? "Latest save"
                : new Date(r.created_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}{" "}
              ·{" "}
              {new Date(r.created_at).toLocaleTimeString(undefined, {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            <p className="text-[11px] text-editor-muted">
              {r.title} · {countBlocks(r.blocks ?? [])} elements
            </p>
            <Button
              variant="ghost"
              onClick={() =>
                onRestore({ blocks: r.blocks ?? [], settings: r.settings ?? {}, title: r.title })
              }
              className="mt-2 rounded-lg bg-editor-line px-3 py-1.5 text-xs font-semibold hover:bg-primary hover:text-primary-foreground"
            >
              Restore this version
            </Button>
          </div>
        ))}
      </div>
    </>
  );
}
