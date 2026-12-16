import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Mail,
  Save,
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Monitor,
  Smartphone,
  Undo2,
  Redo2,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ImagePicker from "@/components/editor/ImagePicker";
import {
  defaultEmailDesign,
  emailKinds,
  emailNames,
  fillEmailText,
  type EmailDesign,
  type EmailKind,
  type EmailBlock,
} from "@/lib/email-design";
import {
  loadEmailDesigns,
  saveEmailDesign,
  previewEmailDesign,
} from "@/lib/email-studio.functions";
const field = "w-full rounded-lg border border-border bg-background p-3 text-sm";
export default function EmailStudio() {
  const load = useServerFn(loadEmailDesigns);
  const save = useServerFn(saveEmailDesign);
  const renderPreview = useServerFn(previewEmailDesign);
  const [emailHtml, setEmailHtml] = useState("");
  const qc = useQueryClient();
  const designs = useQuery({
    queryKey: ["email_designs"],
    queryFn: () => load(),
    refetchOnWindowFocus: false,
  });
  const [kind, setKind] = useState<EmailKind>("contact-received");
  const [design, setDesign] = useState<EmailDesign>(defaultEmailDesign(kind));
  const [selected, setSelected] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [past, setPast] = useState<EmailDesign[]>([]);
  const [future, setFuture] = useState<EmailDesign[]>([]);
  useEffect(() => {
    setDesign(designs.data?.[kind] ?? defaultEmailDesign(kind));
    setSelected(0);
    setPast([]);
    setFuture([]);
  }, [kind, designs.data]);
  const change = (d: EmailDesign) => {
    setPast((p) => [...p, design].slice(-50));
    setFuture([]);
    setEmailHtml("");
    setDesign(d);
    setNotice("");
  };
  const block = design.blocks[selected];
  const update = (changes: Partial<EmailBlock>) =>
    change({
      ...design,
      blocks: design.blocks.map((b, i) => (i === selected ? { ...b, ...changes } : b)),
    });
  const sample = {
    name: "Jordan",
    email: "jordan@example.com",
    position: "Designer",
    message: "I would like to discuss a new project.",
    code: "123456",
    status: "shortlisted",
    update: "We would like to invite you to an interview.",
    interview_date: "Sunday, December 20, 2026",
    interview_time: "02:00 PM PKT",
    interview_location: "https://meet.google.com/example",
    interview_message: "Please bring a copy of your resume.",
  };
  if (designs.isLoading)
    return <p className="py-12 text-muted-foreground">Loading email templates…</p>;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary">
            <Mail className="h-4 w-4" />
            Transactional emails
          </p>
          <h2 className="text-2xl font-bold">Email templates</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose a template, edit its content and preview the exact email.</p>
        </div>
        <Button
          disabled={busy || designs.isLoading}
          onClick={async () => {
            setBusy(true);
            setNotice("");
            try {
              await save({ data: { kind, design } });
              await qc.invalidateQueries({ queryKey: ["email_designs"] });
              setNotice("Email design saved.");
            } catch (e) {
              setNotice(e instanceof Error ? e.message : "Could not save.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <Save className="mr-2 h-4 w-4" />
          {busy ? "Saving…" : "Save template"}
        </Button>
      </div>
      <nav className="flex flex-wrap gap-2" aria-label="Email templates">
        {emailKinds.map((k) => (
          <Button
            key={k}
            variant={k === kind ? "default" : "outline"}
            onClick={() => {
              if (!past.length || confirm("Discard unsaved changes?")) setKind(k);
            }}
          >
            {emailNames[k]}
          </Button>
        ))}
      </nav>
      {designs.error && (
        <p role="alert" className="text-destructive">
          Could not load saved templates.
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}
      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-5 rounded-lg p-5 portal-gloss">
          <label className="grid gap-2 text-xs font-semibold">
            Subject
            <input
              aria-label="Email subject"
              className={field}
              value={design.subject}
              onChange={(e) => change({ ...design, subject: e.target.value })}
            />
          </label>
          <label className="grid gap-2 text-xs font-semibold">
            Preview text
            <input
              aria-label="Email preview text"
              className={field}
              value={design.preheader}
              onChange={(e) => change({ ...design, preheader: e.target.value })}
            />
          </label>
          <div className="border-t border-border pt-4">
            <p className="mb-3 text-sm font-bold">Content blocks</p>
            <div className="space-y-2">
              {design.blocks.map((b, i) => (
                <Button
                  key={b.id}
                  variant={selected === i ? "secondary" : "outline"}
                  className="w-full justify-start truncate"
                  onClick={() => setSelected(i)}
                >
                  {i + 1}. {b.type}
                </Button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-1">
              {(["heading", "text", "image", "button", "divider"] as const).map((type) => (
                <Button
                  key={type}
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    change({
                      ...design,
                      blocks: [
                        ...design.blocks,
                        {
                          id: crypto.randomUUID(),
                          type,
                          text:
                            type === "heading"
                              ? "Your heading"
                              : type === "button"
                                ? "Visit website"
                                : type === "text"
                                  ? "Your message"
                                  : "",
                          url: "",
                          align: "left",
                        },
                      ],
                    });
                    setSelected(design.blocks.length);
                  }}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  {type}
                </Button>
              ))}
            </div>
          </div>
          {block && (
            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Move block up"
                  disabled={selected === 0}
                  onClick={() => {
                    const b = [...design.blocks];
                    [b[selected - 1], b[selected]] = [b[selected], b[selected - 1]];
                    change({ ...design, blocks: b });
                    setSelected(selected - 1);
                  }}
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Move block down"
                  disabled={selected === design.blocks.length - 1}
                  onClick={() => {
                    const b = [...design.blocks];
                    [b[selected + 1], b[selected]] = [b[selected], b[selected + 1]];
                    change({ ...design, blocks: b });
                    setSelected(selected + 1);
                  }}
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Remove block"
                  disabled={design.blocks.length === 1}
                  onClick={() => {
                    change({ ...design, blocks: design.blocks.filter((_, i) => i !== selected) });
                    setSelected(Math.max(0, selected - 1));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {block.type !== "divider" && (
                <label className="grid gap-2 text-xs">
                  {block.type === "image" ? "Image description" : "Text"}
                  <textarea
                    aria-label="Email block text"
                    className={`${field} min-h-28`}
                    value={block.text}
                    onChange={(e) => update({ text: e.target.value })}
                  />
                </label>
              )}
              {block.type === "image" && (
                <ImagePicker
                  label="Email image"
                  value={block.url}
                  onChange={(url) =>
                    update({
                      url: url.startsWith("/")
                        ? new URL(url, "https://metaedge-web.lovable.app").href
                        : url,
                    })
                  }
                />
              )}
              {block.type === "button" && (
                <label className="grid gap-2 text-xs">
                  Link address
                  <input
                    aria-label="Email button link"
                    className={field}
                    value={block.url}
                    onChange={(e) => update({ url: e.target.value })}
                  />
                </label>
              )}
              <label className="grid gap-2 text-xs">
                Alignment
                <select
                  aria-label="Email block alignment"
                  className={field}
                  value={block.align}
                  onChange={(e) => update({ align: e.target.value as EmailBlock["align"] })}
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </label>
            </div>
          )}
        </aside>
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-semibold">Email preview</span>
            <div className="flex gap-1">
              <Button
                size="icon"
                variant="ghost"
                aria-label="Undo email edit"
                disabled={!past.length}
                onClick={() => {
                  const prev = past.at(-1);
                  if (!prev) return;
                  setFuture((f) => [design, ...f]);
                  setDesign(prev);
                  setPast((p) => p.slice(0, -1));
                }}
              >
                <Undo2 className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Redo email edit"
                disabled={!future.length}
                onClick={() => {
                  const next = future[0];
                  if (!next) return;
                  setPast((p) => [...p, design]);
                  setDesign(next);
                  setFuture((f) => f.slice(1));
                }}
              >
                <Redo2 className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant={!mobile ? "secondary" : "ghost"}
                aria-label="Desktop email preview"
                onClick={() => setMobile(false)}
              >
                <Monitor className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant={mobile ? "secondary" : "ghost"}
                aria-label="Mobile email preview"
                onClick={() => setMobile(true)}
              >
                <Smartphone className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <Button
            variant="outline"
            className="mb-4 gap-2"
            onClick={async () => {
              try {
                const result = await renderPreview({ data: design });
                setEmailHtml(result.html);
              } catch (e) {
                setNotice(e instanceof Error ? e.message : "Could not render preview.");
              }
            }}
          >
            <Eye className="h-4 w-4" />
            Rendered email preview
          </Button>
          {emailHtml && (
            <iframe
              title="Rendered email preview"
              sandbox=""
              srcDoc={emailHtml}
              className={`mb-5 h-[650px] w-full rounded-lg border border-border ${mobile ? "max-w-[360px]" : "max-w-[650px]"}`}
            />
          )}
          <div className="rounded-lg bg-muted/60 p-4 sm:p-8">
            <div
              className={`mx-auto rounded-lg border border-border bg-background p-6 sm:p-8 ${mobile ? "max-w-[360px]" : "max-w-[600px]"}`}
            >
              <p className="mb-6 text-sm font-bold text-primary">MetaEdge Creatives</p>
              {design.blocks.map((b, i) => (
                <div
                  key={b.id}
                  className={`mb-5 cursor-pointer rounded border p-1 ${selected === i ? "border-primary/50" : "border-transparent"} ${b.align === "center" ? "text-center" : b.align === "right" ? "text-right" : "text-left"}`}
                  onClick={() => setSelected(i)}
                >
                  {b.type === "heading" ? (
                    <h2 className="text-2xl font-bold">{fillEmailText(b.text, sample)}</h2>
                  ) : b.type === "text" ? (
                    <p className="whitespace-pre-line text-base leading-relaxed">
                      {fillEmailText(b.text, sample)}
                    </p>
                  ) : b.type === "image" && b.url ? (
                    <img src={b.url} alt={b.text} className="w-full" />
                  ) : b.type === "button" ? (
                    <span className="inline-block rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
                      {fillEmailText(b.text, sample)}
                    </span>
                  ) : b.type === "divider" ? (
                    <hr className="border-border" />
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
