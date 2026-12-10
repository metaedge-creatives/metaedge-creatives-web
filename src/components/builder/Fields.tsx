import ImagePicker from '@/components/editor/ImagePicker';
import { type FieldDef, ICONS, type PageSettings } from "@/lib/builder-blocks";
import { ICON_MAP } from "./BlockView";

export const inputCls = "w-full rounded-lg border border-editor-line bg-editor px-2.5 py-2 text-[13px] text-editor-foreground outline-hidden placeholder:text-editor-muted/60 focus:border-primary";

export function FieldInput({ f, value, onChange, globals }: { f: FieldDef; value: string; onChange: (v: string) => void; globals?: PageSettings["colors"] }) {
  if (["src", "image", "avatar", "bgImage"].includes(f.key) && f.kind === "url") return <ImagePicker label={f.label} value={value} onChange={onChange} />;
  if (f.key === "images" && f.kind === "textarea") return <div className="space-y-3"><textarea className={`${inputCls} min-h-24`} value={value} onChange={e => onChange(e.target.value)} /><ImagePicker label="Add gallery image" value="" onChange={src => onChange([value, src].filter(Boolean).join("\n"))} /></div>;
  if (f.kind === "textarea") return <textarea className={`${inputCls} min-h-24 font-[inherit]`} value={value} onChange={(e) => onChange(e.target.value)} />;
  if (f.kind === "select") return (
    <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
      {f.options?.map((o) => <option key={o} value={o}>{o === "" ? "Default" : o}</option>)}
    </select>
  );
  if (f.kind === "number") return <input type="number" className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />;
  if (f.kind === "datetime") return <input type="datetime-local" className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />;
  if (f.kind === "color") {
    const sw = Object.entries(globals ?? {}).filter(([, v]) => v) as [string, string][];
    return (
      <div className="space-y-1.5">
        <div className="flex gap-2">
          <input type="color" aria-label={`${f.label} picker`} className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-editor-line bg-editor p-0.5" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)} />
          <input className={inputCls} placeholder="e.g. #ffffff" value={value} onChange={(e) => onChange(e.target.value)} />
          {value && <button type="button" onClick={() => onChange("")} className="shrink-0 rounded-lg px-2 text-xs text-editor-muted hover:text-editor-foreground">Clear</button>}
        </div>
        {sw.length > 0 && <div className="flex flex-wrap gap-1.5">{sw.map(([k, v]) => <button type="button" key={k} title={`Global ${k}`} onClick={() => onChange(`var(--g-${k})`)} className="h-6 w-6 rounded-full border border-editor-line" style={{ background: v }} />)}</div>}
      </div>
    );
  }
  if (f.kind === "icon") return (
    <div className="grid grid-cols-7 gap-1">
      <button type="button" onClick={() => onChange("")} className={`grid h-8 place-items-center rounded-md text-[10px] ${!value ? "bg-primary text-primary-foreground" : "bg-editor hover:bg-editor-line"}`}>None</button>
      {ICONS.map((n) => { const I = ICON_MAP[n]!; return <button type="button" key={n} title={n} aria-label={n} onClick={() => onChange(n)} className={`grid h-8 place-items-center rounded-md ${value === n ? "bg-primary text-primary-foreground" : "bg-editor hover:bg-editor-line"}`}><I className="h-4 w-4" /></button>; })}
    </div>
  );
  return <input className={inputCls} value={value} placeholder={f.kind === "url" ? "https://… or /page" : ""} onChange={(e) => onChange(e.target.value)} />;
}
