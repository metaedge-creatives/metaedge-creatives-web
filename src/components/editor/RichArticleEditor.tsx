import { useState } from "react";
import { createPortal } from "react-dom";
import ArticleContent from "./ArticleContent";
import { articleStats } from "@/lib/article-utils";
import { Maximize2, Minimize2, Eye, Pencil, Download, Unlink, Eraser } from "lucide-react";
import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import { marked } from "marked";
import StarterKit from "@tiptap/starter-kit";
import { TableKit } from "@tiptap/extension-table";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Code,
  Undo2,
  Redo2,
  Link,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Minus,
  Table2,
  Highlighter,
  Rows3,
  Columns3,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ImagePicker from "./ImagePicker";
import { readDocument } from "./ArticleContent";
import { safeWebsiteLink } from "@/lib/website-config";
export default function RichArticleEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [full, setFull] = useState(false);
  const [preview, setPreview] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState("");
  const doc = readDocument(value);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      Image.extend({
        addAttributes() {
          return { ...this.parent?.(), size: { default: "full" }, caption: { default: "" } };
        },
      }),
      TableKit,
      Highlight,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: doc ?? marked.parse(value, { async: false }),
    onUpdate: ({ editor }) => onChange(JSON.stringify(editor.getJSON())),
  });
  useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current
        ? {
            selection: current.state.selection.from,
            transaction: current.state.doc,
            marks: current.state.storedMarks,
          }
        : null,
  });
  if (!editor) return <p className="p-6 text-muted-foreground">Loading article editor…</p>;
  const controls = [
    {
      label: "Bold",
      icon: Bold,
      run: () => editor.chain().focus().toggleBold().run(),
      active: editor.isActive("bold"),
    },
    {
      label: "Italic",
      icon: Italic,
      run: () => editor.chain().focus().toggleItalic().run(),
      active: editor.isActive("italic"),
    },
    {
      label: "Underline",
      icon: Underline,
      run: () => editor.chain().focus().toggleUnderline().run(),
      active: editor.isActive("underline"),
    },
    {
      label: "Strikethrough",
      icon: Strikethrough,
      run: () => editor.chain().focus().toggleStrike().run(),
      active: editor.isActive("strike"),
    },
    {
      label: "Bullet list",
      icon: List,
      run: () => editor.chain().focus().toggleBulletList().run(),
      active: editor.isActive("bulletList"),
    },
    {
      label: "Numbered list",
      icon: ListOrdered,
      run: () => editor.chain().focus().toggleOrderedList().run(),
      active: editor.isActive("orderedList"),
    },
    {
      label: "Quote",
      icon: Quote,
      run: () => editor.chain().focus().toggleBlockquote().run(),
      active: editor.isActive("blockquote"),
    },
    {
      label: "Code block",
      icon: Code,
      run: () => editor.chain().focus().toggleCodeBlock().run(),
      active: editor.isActive("codeBlock"),
    },
    {
      label: "Link",
      icon: Link,
      run: () => {
        setHref(editor.getAttributes("link").href ?? "https://");
        setLinkOpen(true);
      },
      active: editor.isActive("link"),
    },
    ...(
      [
        { icon: AlignLeft, align: "left" },
        { icon: AlignCenter, align: "center" },
        { icon: AlignRight, align: "right" },
      ] as const
    ).map((v) => ({
      label: `Align ${v.align}`,
      icon: v.icon,
      run: () => editor.chain().focus().setTextAlign(v.align).run(),
      active: editor.isActive({ textAlign: v.align }),
    })),
    {
      label: "Highlight",
      icon: Highlighter,
      run: () => editor.chain().focus().toggleHighlight().run(),
      active: editor.isActive("highlight"),
    },
    {
      label: "Insert table",
      icon: Table2,
      run: () =>
        editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
      active: editor.isActive("table"),
    },
    ...(editor.isActive("table")
      ? [
          {
            label: "Add row",
            icon: Rows3,
            run: () => editor.chain().focus().addRowAfter().run(),
            active: false,
          },
          {
            label: "Add column",
            icon: Columns3,
            run: () => editor.chain().focus().addColumnAfter().run(),
            active: false,
          },
          {
            label: "Delete row",
            icon: Trash2,
            run: () => editor.chain().focus().deleteRow().run(),
            active: false,
          },
          {
            label: "Delete column",
            icon: Trash2,
            run: () => editor.chain().focus().deleteColumn().run(),
            active: false,
          },
          {
            label: "Delete table",
            icon: Trash2,
            run: () => editor.chain().focus().deleteTable().run(),
            active: false,
          },
        ]
      : []),
    {
      label: "Divider",
      icon: Minus,
      run: () => editor.chain().focus().setHorizontalRule().run(),
      active: false,
    },
    {
      label: "Remove link",
      icon: Unlink,
      run: () => editor.chain().focus().unsetLink().run(),
      active: false,
    },
    {
      label: "Clear formatting",
      icon: Eraser,
      run: () => editor.chain().focus().unsetAllMarks().clearNodes().run(),
      active: false,
    },
    { label: "Undo", icon: Undo2, run: () => editor.chain().focus().undo().run(), active: false },
    { label: "Redo", icon: Redo2, run: () => editor.chain().focus().redo().run(), active: false },
  ];
  const stats = articleStats(value);
  const canvas = (
    <div
      className={
        full
          ? "fixed inset-0 z-[110] overflow-auto bg-[radial-gradient(900px_circle_at_10%_0%,hsl(350_78%_42%/0.1),transparent_60%)] bg-background"
          : "overflow-hidden rounded-3xl border border-primary/15 bg-background shadow-[0_30px_70px_-35px_hsl(350_78%_30%/0.35)]"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/10 bg-gradient-to-r from-primary/[0.08] via-white to-white px-5 py-3">
        <span className="text-xs text-muted-foreground">
          {stats.words} words · {stats.minutes} min read
        </span>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title={preview ? "Edit article" : "Preview article"}
            aria-label={preview ? "Edit article" : "Preview article"}
            onClick={() => setPreview(!preview)}
          >
            {preview ? <Pencil className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Export article"
            aria-label="Export article"
            onClick={() => {
              const url = URL.createObjectURL(
                new Blob([JSON.stringify(editor.getJSON(), null, 2)], { type: "application/json" }),
              );
              const a = document.createElement("a");
              a.href = url;
              a.download = "article.json";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title={full ? "Exit full screen" : "Full screen editor"}
            aria-label={full ? "Exit full screen" : "Full screen editor"}
            onClick={() => setFull(!full)}
          >
            {full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      <div className="glossy-surface sticky top-0 z-10 mx-3 mt-3 flex flex-wrap items-center gap-1 rounded-2xl p-2">
        <select
          aria-label="Text style"
          className="rounded-xl border border-primary/15 bg-white p-2 text-sm"
          value={editor.isActive("heading") ? editor.getAttributes("heading").level : "paragraph"}
          onChange={(e) => {
            if (e.target.value === "paragraph") editor.chain().focus().setParagraph().run();
            else
              editor
                .chain()
                .focus()
                .toggleHeading({ level: Number(e.target.value) as 1 | 2 | 3 })
                .run();
          }}
        >
          <option value="paragraph">Paragraph</option>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
        </select>
        {controls.map((c) => (
          <Button
            key={c.label}
            type="button"
            variant={c.active ? "secondary" : "ghost"}
            size="icon"
            className={`rounded-xl ${c.active ? "bg-primary/10 text-primary" : "hover:text-primary"}`}
            title={c.label}
            aria-label={c.label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={c.run}
          >
            <c.icon className="h-4 w-4" />
          </Button>
        ))}
      </div>
      {preview ? (
        <div className="mx-auto max-w-3xl px-6 py-8">
          <ArticleContent content={value} />
        </div>
      ) : (
        <EditorContent
          editor={editor}
          className="article-content mx-auto my-4 min-h-96 max-w-4xl rounded-2xl bg-white p-5 shadow-sm ring-1 ring-primary/10 sm:p-10"
        />
      )}
      {editor.isActive("image") && (
        <div className="grid gap-3 border-t border-border p-4 sm:grid-cols-3">
          <label className="grid gap-2 text-xs">
            Image description
            <input
              aria-label="Image description"
              className="rounded border border-border bg-background p-2"
              value={editor.getAttributes("image").alt ?? ""}
              onChange={(e) =>
                editor.chain().updateAttributes("image", { alt: e.target.value }).run()
              }
            />
          </label>
          <label className="grid gap-2 text-xs">
            Caption
            <input
              aria-label="Image caption"
              className="rounded border border-border bg-background p-2"
              value={editor.getAttributes("image").caption ?? ""}
              onChange={(e) =>
                editor.chain().updateAttributes("image", { caption: e.target.value }).run()
              }
            />
          </label>
          <label className="grid gap-2 text-xs">
            Image size
            <select
              aria-label="Image size"
              className="rounded border border-border bg-background p-2"
              value={editor.getAttributes("image").size ?? "full"}
              onChange={(e) =>
                editor.chain().updateAttributes("image", { size: e.target.value }).run()
              }
            >
              <option value="full">Full width</option>
              <option value="medium">Medium</option>
              <option value="small">Small</option>
            </select>
          </label>
          <Button
            type="button"
            variant="outline"
            onClick={() => editor.chain().focus().deleteSelection().run()}
          >
            <Trash2 className="h-4 w-4" />
            Remove image
          </Button>
        </div>
      )}
      <div className="border-t border-border p-4">
        <ImagePicker
          label="Article image"
          value=""
          onChange={(src) => src && editor.chain().focus().setImage({ src, alt: "" }).run()}
        />
      </div>
      {linkOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit link"
          className="fixed inset-0 z-[120] grid place-items-center bg-foreground/40 p-5"
        >
          <div className="w-full max-w-md space-y-4 rounded-lg border border-border bg-background p-6">
            <h3 className="font-bold">Edit link</h3>
            <label className="grid gap-2 text-sm">
              Link address
              <input
                aria-label="Link address"
                value={href}
                onChange={(e) => setHref(e.target.value)}
                className="rounded border border-border bg-background p-3"
              />
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setLinkOpen(false)}>
                Cancel
              </Button>
              <Button
                type="button"
                disabled={!safeWebsiteLink(href)}
                onClick={() => {
                  editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
                  setLinkOpen(false);
                }}
              >
                Apply link
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
  return full ? createPortal(canvas, document.body) : canvas;
}
