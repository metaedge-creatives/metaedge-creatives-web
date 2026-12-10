import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  Save,
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
  EyeOff,
  Eye,
  PanelLeftClose,
  PanelLeftOpen,
  MousePointerClick,
  ExternalLink,
  Image as ImageIcon,
  Paintbrush,
  Type,
  History,
  Undo2,
  Redo2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useWebsiteConfig } from "@/hooks/use-website-config";
import { Button } from "@/components/ui/button";
import { createPageEditPreview, editableElement, readPageElement, validPageEdit, type PageEdit } from "@/lib/page-edits";
import ImagePicker from "./ImagePicker";

type Viewport = "desktop" | "tablet" | "mobile";
type InspectorTab = "content" | "style" | "images" | "changes";
type PageImageItem = { selector: string; src: string; alt: string };

export default function ExistingPageEditor({
  path,
  title,
  onClose,
}: {
  path: string;
  title: string;
  onClose: () => void;
}) {
  const { data: config } = useWebsiteConfig();
  const qc = useQueryClient();
  const frame = useRef<HTMLIFrameElement>(null);
  const listeners = useRef<(() => void) | null>(null);
  const preview = useRef<((edits: PageEdit[]) => void) | null>(null);
  const initialized = useRef(false);
  const [history, setHistory] = useState<PageEdit[][]>([]);
  const [future, setFuture] = useState<PageEdit[][]>([]);
  const [edits, setEdits] = useState<PageEdit[]>(config?.pageEdits[path] ?? []);
  const [selected, setSelected] = useState<PageEdit | null>(null);
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [panelOpen, setPanelOpen] = useState(true);
  const [tab, setTab] = useState<InspectorTab>("content");
  const [pageImages, setPageImages] = useState<PageImageItem[]>([]);
  const [notice, setNotice] = useState("");
  const [mounted, setMounted] = useState(false);
  const editsRef = useRef(edits);
  editsRef.current = edits;

  useEffect(() => {
    if (!config || initialized.current) return;
    initialized.current = true;
    const saved = config.pageEdits[path] ?? [];
    editsRef.current = saved;
    setEdits(saved);
    preview.current?.(saved);
  }, [config, path]);

  const updateEdits = (next: PageEdit[]) => {
    if (JSON.stringify(next) === JSON.stringify(editsRef.current)) return;
    const previous = editsRef.current;
    setHistory((past) => [...past.slice(-49), previous]);
    setFuture([]);
    editsRef.current = next;
    setEdits(next);
    preview.current?.(next);
    setNotice("");
  };

  useEffect(() => {
    setMounted(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const retry = window.setInterval(() => {
      if (!preview.current) bind();
    }, 500);
    return () => {
      window.clearInterval(retry);
      document.body.style.overflow = prev;
      listeners.current?.();
    };
  }, []);

  const save = useMutation({
    mutationFn: async () => {
      if (!config || edits.some((e) => !validPageEdit(e))) {
        throw new Error("Check the image and link addresses.");
      }
      const { error } = await supabase.from("site_settings").upsert({
        key: "website_editor",
        enabled: true,
        value: {
          ...config,
          pageEdits: { ...config.pageEdits, [path]: edits },
        } as never,
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error("Could not publish page edits.");
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["website_config"] });
      setNotice("Page changes published");
    },
    onError: (e: Error) => setNotice(e.message),
  });

  const patch = (p: Partial<PageEdit>) => {
    if (!selected) return;
    const next = { ...selected, ...p };
    setSelected(next);
    const all = [...edits.filter((e) => e.selector !== next.selector), next];
    updateEdits(all);
  };

  const bind = () => {
    const doc = frame.current?.contentDocument;
    const root = doc?.querySelector(".site-page-content");
    if (!doc || !root) return;
    if (!doc.getElementById("me-live-editor-style")) {
      const style = doc.createElement("style");
      style.id = "me-live-editor-style";
      style.textContent =
        "[data-me-hover]{outline:2px dashed #c41e3a !important;outline-offset:2px !important;cursor:pointer !important;}" +
        "[data-me-selected]{outline:2px solid #c41e3a !important;outline-offset:3px !important;}";
      doc.head.appendChild(style);
    }
    listeners.current?.();
    preview.current = createPageEditPreview(root);
    preview.current(editsRef.current);
    const cleanups: (() => void)[] = [];
    const on = (type: string, handler: (e: Event) => void) => {
      doc.addEventListener(type, handler, true);
      cleanups.push(() => doc.removeEventListener(type, handler, true));
    };
    listeners.current = () => cleanups.forEach((cleanup) => cleanup());
    const refreshImages = () => {
      const imgs = Array.from(root.querySelectorAll("img"))
      .map((img) => ({
        selector: readPageElement(img, root).selector,
        src: img.getAttribute("src") ?? "",
        alt: img.getAttribute("alt") ?? "",
      }))
      .filter((i) => i.src);
    setPageImages(imgs);
    };
    refreshImages();
    const observer = new MutationObserver(() => {
      observer.disconnect();
      preview.current?.(editsRef.current);
      refreshImages();
      observer.observe(root, { childList: true, subtree: true });
    });
    observer.observe(root, { childList: true, subtree: true });
    cleanups.push(() => observer.disconnect());
    on("submit", (e) => e.preventDefault());
    let hovered: Element | null = null;
    on(
      "mouseover",
      (e) => {
        const target =
          e.target && (e.target as Node).nodeType === 1
            ? editableElement(e.target as Element, root)
            : null;
        if (hovered && hovered !== target) hovered.removeAttribute("data-me-hover");
        if (target && root.contains(target)) {
          target.setAttribute("data-me-hover", "1");
          hovered = target;
        }
      },
    );
    on(
      "click",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        const target =
          e.target && (e.target as Node).nodeType === 1
            ? editableElement(e.target as Element, root)
            : null;
        if (!target || !root.contains(target)) return;
        const editable = target;
        doc.querySelectorAll("[data-me-selected]").forEach((el) => el.removeAttribute("data-me-selected"));
        editable.setAttribute("data-me-selected", "1");
        const value = readPageElement(editable, root);
        setPanelOpen(true);
        setTab("content");
        setSelected({ ...value, ...editsRef.current.find((v) => v.selector === value.selector) });
      },
    );
  };

  const frameWidth =
    viewport === "mobile" ? "w-[390px] max-w-full" : viewport === "tablet" ? "w-[768px] max-w-full" : "w-full";

  const content = (
    <div className="fixed inset-0 z-[100] flex flex-col bg-editor text-editor-foreground">
      <header className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-editor-line bg-editor-panel px-3 py-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onClose} className="gap-1.5 hover:bg-editor-line">
            <ArrowLeft className="h-4 w-4" />
            Pages
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title={panelOpen ? "Collapse editor panel" : "Expand editor panel"}
            aria-label={panelOpen ? "Collapse editor panel" : "Expand editor panel"}
            onClick={() => setPanelOpen(!panelOpen)}
            className="hover:bg-editor-line"
          >
            {panelOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </Button>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-editor-muted">
              MetaEdge Creatives Admin Portal · Website editor
            </p>
            <p className="truncate text-sm font-semibold">
              {title} <span className="font-normal text-editor-muted">({path})</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-editor p-1">
          {(
            [
              ["desktop", Monitor, "Desktop"],
              ["tablet", Tablet, "Tablet"],
              ["mobile", Smartphone, "Mobile"],
            ] as const
          ).map(([v, Icon, label]) => (
            <Button
              key={v}
              variant="ghost"
              size="icon"
              title={label}
              aria-label={label}
              onClick={() => setViewport(v)}
              className={`h-8 w-8 rounded-lg ${viewport === v ? "bg-primary text-primary-foreground" : "text-editor-muted hover:bg-editor-line hover:text-editor-foreground"}`}
            >
              <Icon className="h-4 w-4" />
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {notice && (
            <span role="status" className="hidden text-xs text-editor-muted sm:inline">
              {notice}
            </span>
          )}
          <Button asChild variant="ghost" size="sm" className="hidden gap-1.5 hover:bg-editor-line sm:inline-flex">
            <a href={path} target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4" />
              Open live
            </a>
          </Button>
          <Button variant="ghost" size="icon" aria-label="Undo" title="Undo" disabled={!history.length} onClick={() => {
            const previous = history.at(-1);
            if (!previous) return;
            const current = editsRef.current;
            setFuture((next) => [...next, current]);
            setHistory((past) => past.slice(0, -1));
            editsRef.current = previous;
            setEdits(previous);
            preview.current?.(previous);
            setSelected(null);
          }}><Undo2 className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" aria-label="Redo" title="Redo" disabled={!future.length} onClick={() => {
            const next = future.at(-1);
            if (!next) return;
            const current = editsRef.current;
            setHistory((past) => [...past, current]);
            setFuture((remaining) => remaining.slice(0, -1));
            editsRef.current = next;
            setEdits(next);
            preview.current?.(next);
            setSelected(null);
          }}><Redo2 className="h-4 w-4" /></Button>
          <Button size="sm" disabled={save.isPending || !config} onClick={() => save.mutate()} className="gap-1.5">
            <Save className="h-4 w-4" />
            {save.isPending ? "Publishing…" : "Publish"}
          </Button>
        </div>
      </header>
      <div className="relative flex min-h-0 flex-1">
        {panelOpen && (
          <aside className="absolute inset-y-0 left-0 z-10 flex w-[min(300px,85vw)] shrink-0 flex-col md:relative md:w-[300px] border-r border-editor-line bg-editor-panel xl:w-[330px]">
            <div className="flex items-center justify-between border-b border-editor-line px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold">Live page inspector</h2>
                <p className="text-[11px] text-editor-muted">Click any element on the page to edit</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Collapse panel"
                onClick={() => setPanelOpen(false)}
                className="h-8 w-8 text-editor-muted hover:bg-editor-line hover:text-editor-foreground"
              >
                <PanelLeftClose className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-4 gap-1 border-b border-editor-line p-2">
              {(
                [
                  ["content", Type, "Content"],
                  ["style", Paintbrush, "Style"],
                  ["images", ImageIcon, `Images (${pageImages.length})`],
                  ["changes", History, `Edits (${edits.length})`],
                ] as const
              ).map(([key, Icon, label]) => (
                <Button
                  variant="ghost"
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`flex flex-col items-center gap-1 rounded-lg px-1.5 py-2 text-[10px] font-semibold transition ${tab === key ? "bg-primary text-primary-foreground" : "text-editor-muted hover:bg-editor-line hover:text-editor-foreground"}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="truncate">{label}</span>
                </Button>
              ))}
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {tab === "images" ? (
                <div className="space-y-3">
                  <p className="text-xs text-editor-muted">
                    Every image on this page. Click Replace to swap any image instantly.
                  </p>
                  {pageImages.length === 0 ? (
                    <p className="text-xs text-editor-muted">No images detected on this page yet.</p>
                  ) : (
                    pageImages.map((img, i) => {
                      const current = edits.find((e) => e.selector === img.selector);
                      const src = current?.src ?? img.src;
                      return (
                        <div key={img.selector + i} className="space-y-2 rounded-xl border border-editor-line bg-editor p-2.5">
                          <div className="flex items-center gap-2.5">
                            <img src={src} alt={img.alt} className="h-12 w-16 shrink-0 rounded-lg object-cover bg-editor-panel" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-medium text-editor-foreground">{img.alt || `Image #${i + 1}`}</p>
                              <p className="truncate text-[10px] text-editor-muted">{src}</p>
                            </div>
                          </div>
                          <ImagePicker
                            value={src}
                            onChange={(nextSrc) => {
                              const next: PageEdit = { ...(current ?? { selector: img.selector, alt: img.alt }), src: nextSrc };
                              const all = [...edits.filter((e) => e.selector !== img.selector), next];
                              updateEdits(all);
                              if (selected?.selector === next.selector) setSelected(next);
                            }}
                          />
                        </div>
                      );
                    })
                  )}
                </div>
              ) : tab === "changes" ? (
                <div className="space-y-2.5">
                  {edits.length === 0 ? (
                    <p className="text-xs text-editor-muted">No unsaved or published edits on this page yet.</p>
                  ) : (
                    <>
                      {edits.map((e, i) => (
                        <div key={e.selector + i} className="flex items-center justify-between gap-2 rounded-xl border border-editor-line bg-editor p-2.5 text-xs">
                          <span className="truncate text-editor-foreground">{e.text || e.src || e.bgImage || e.selector}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-editor-muted hover:text-editor-foreground"
                            onClick={() => {
                              const rest = edits.filter((x) => x.selector !== e.selector);
                              updateEdits(rest);
                              setSelected(null);
                            }}
                          >
                            Reset
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-editor-line bg-editor text-editor-foreground hover:bg-editor-line"
                        onClick={() => {
                          updateEdits([]);
                          setSelected(null);
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset all page changes
                      </Button>
                    </>
                  )}
                </div>
              ) : selected && tab === "style" ? (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
                      Text color
                      <input
                        type="color"
                        value={selected.color || "#111111"}
                        onChange={(e) => patch({ color: e.target.value })}
                        className="h-9 w-full cursor-pointer rounded-lg border border-editor-line bg-editor p-1"
                      />
                    </label>
                    <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
                      Background
                      <input
                        type="color"
                        value={selected.bgColor || "#ffffff"}
                        onChange={(e) => patch({ bgColor: e.target.value })}
                        className="h-9 w-full cursor-pointer rounded-lg border border-editor-line bg-editor p-1"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
                      Font size
                      <input
                        placeholder="e.g. 24px"
                        value={selected.fontSize ?? ""}
                        onChange={(e) => patch({ fontSize: e.target.value })}
                        className="rounded-lg border border-editor-line bg-editor px-2.5 py-2 text-xs text-editor-foreground outline-hidden focus:border-primary"
                      />
                    </label>
                    <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
                      Weight
                      <select
                        value={selected.fontWeight ?? ""}
                        onChange={(e) => patch({ fontWeight: e.target.value })}
                        className="rounded-lg border border-editor-line bg-editor px-2.5 py-2 text-xs text-editor-foreground outline-hidden focus:border-primary"
                      >
                        <option value="">Default</option>
                        <option value="400">Regular</option>
                        <option value="500">Medium</option>
                        <option value="600">Semibold</option>
                        <option value="700">Bold</option>
                      </select>
                    </label>
                  </div>
                  <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
                    Text alignment
                    <div className="grid grid-cols-3 gap-1.5">
                      {(["left", "center", "right"] as const).map((align) => (
                        <Button
                          variant="outline"
                          key={align}
                          type="button"
                          onClick={() => patch({ textAlign: align })}
                          className={`rounded-lg border px-2 py-1.5 text-xs capitalize ${selected.textAlign === align ? "border-primary bg-primary text-primary-foreground" : "border-editor-line bg-editor text-editor-muted hover:text-editor-foreground"}`}
                        >
                          {align}
                        </Button>
                      ))}
                    </div>
                  </label>
                  <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
                    Font family
                    <select aria-label="Font family" value={selected.fontFamily ?? ""} onChange={(e) => patch({ fontFamily: e.target.value })} className="rounded-lg border border-editor-line bg-editor px-2.5 py-2">
                      <option value="">Default</option>
                      <option value="Arial, sans-serif">Arial</option>
                      <option value="Georgia, serif">Georgia</option>
                      <option value="system-ui, sans-serif">System</option>
                      <option value="monospace">Monospace</option>
                    </select>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {([ ["lineHeight", "Line height"], ["padding", "Padding"], ["margin", "Margin"], ["borderRadius", "Corner radius"], ["width", "Width"], ["height", "Height"] ] as const).map(([key, label]) => (
                      <label key={key} className="grid gap-1.5 text-xs font-medium text-editor-muted">
                        {label}
                        <input aria-label={label} value={selected[key] ?? ""} onChange={(e) => patch({ [key]: e.target.value })} placeholder="Default" className="min-w-0 rounded-lg border border-editor-line bg-editor px-2.5 py-2 text-editor-foreground" />
                      </label>
                    ))}
                  </div>
                  {selected.src !== undefined && <label className="grid gap-1.5 text-xs font-medium text-editor-muted">Image fit
                    <select aria-label="Image fit" value={selected.objectFit ?? "cover"} onChange={(e) => patch({ objectFit: e.target.value as PageEdit["objectFit"] })} className="rounded-lg border border-editor-line bg-editor p-2">
                      <option value="cover">Cover</option><option value="contain">Contain</option><option value="fill">Fill</option><option value="none">Original size</option>
                    </select>
                  </label>}
                  <div className="space-y-2 rounded-xl border border-editor-line bg-editor p-3">
                    <p className="text-xs font-medium text-editor-muted">Background image</p>
                    <ImagePicker value={selected.bgImage ?? ""} onChange={(bgImage) => patch({ bgImage })} />
                  </div>
                </div>
              ) : selected ? (
                <>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => {
                    const root = frame.current?.contentDocument?.querySelector(".site-page-content");
                    const parent = root?.querySelector(selected.selector)?.parentElement;
                    if (!root || !parent || parent === root) return;
                    const value = readPageElement(parent, root);
                    setSelected({ ...value, ...edits.find((edit) => edit.selector === value.selector) });
                  }}>Select parent container</Button>
                  {selected.text !== undefined && (
                    <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
                      Text content
                      <textarea
                        aria-label="Selected text"
                        className="min-h-28 rounded-xl border border-editor-line bg-editor p-3 text-sm text-editor-foreground outline-hidden focus:border-primary"
                        value={selected.text}
                        onChange={(e) => patch({ text: e.target.value })}
                      />
                    </label>
                  )}
                  {selected.href !== undefined && (
                    <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
                      Link URL
                      <input
                        aria-label="Selected link"
                        className="rounded-xl border border-editor-line bg-editor px-3 py-2 text-sm text-editor-foreground outline-hidden focus:border-primary"
                        value={selected.href}
                        onChange={(e) => patch({ href: e.target.value })}
                      />
                    </label>
                  )}
                  {selected.src !== undefined && (
                    <div className="space-y-3 rounded-xl border border-editor-line bg-editor p-3">
                      <ImagePicker value={selected.src} onChange={(src) => patch({ src })} />
                      <label className="grid gap-1.5 text-xs font-medium text-editor-muted">
                        Alternative text
                        <input
                          className="rounded-lg border border-editor-line bg-editor-panel px-3 py-2 text-sm text-editor-foreground outline-hidden focus:border-primary"
                          value={selected.alt ?? ""}
                          onChange={(e) => patch({ alt: e.target.value })}
                        />
                      </label>
                    </div>
                  )}
                  <div className="flex flex-col gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => patch({ hidden: !selected.hidden })}
                      className="justify-start gap-2 border-editor-line bg-editor text-editor-foreground hover:bg-editor-line"
                    >
                      {selected.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      {selected.hidden ? "Show element" : "Hide element"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        updateEdits(edits.filter((e) => e.selector !== selected.selector));
                        setSelected(null);
                      }}
                      className="justify-start gap-2 text-editor-muted hover:bg-editor-line hover:text-editor-foreground"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset element
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-editor-line bg-editor/60 px-5 py-10 text-center">
                  <MousePointerClick className="mb-3 h-8 w-8 text-primary" />
                  <p className="text-sm font-medium text-editor-foreground">Select anything on the page</p>
                  <p className="mt-1 text-xs text-editor-muted">
                    Click any heading, paragraph, button, link, or image on the live preview to edit it directly.
                  </p>
                </div>
              )}
            </div>
            <div className="border-t border-editor-line px-4 py-3 text-xs text-editor-muted">
              {edits.length} {edits.length === 1 ? "change" : "changes"} queued
            </div>
          </aside>
        )}
        <main className="relative flex min-w-0 flex-1 items-stretch justify-center overflow-auto bg-editor p-3">
          {!panelOpen && (
            <Button
              size="sm"
              onClick={() => setPanelOpen(true)}
              className="no-default-hover-elevate no-default-active-elevate absolute bottom-5 left-5 z-[110] h-9 max-h-9 shrink-0 self-end gap-2 rounded-lg shadow-lg"
            >
              <PanelLeftOpen className="h-4 w-4" />
              Inspector
            </Button>
          )}
          <iframe
            ref={frame}
            data-page-editor=""
            title={`${title} live page editor`}
            src={path}
            onLoad={() => {
              bind();
            }}
            className={`h-full rounded-xl border border-editor-line bg-background shadow-2xl transition-[width] duration-200 ${frameWidth}`}
          />
        </main>
      </div>
    </div>
  );
  return mounted ? createPortal(content, document.body) : null;
}
