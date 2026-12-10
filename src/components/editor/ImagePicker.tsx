import { useState } from "react";
import { ImagePlus, X, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useImageLibrary } from "@/hooks/use-image-library";
export default function ImagePicker({
  value,
  onChange,
  label = "Featured image",
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
}) {
  const media = useImageLibrary();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [search, setSearch] = useState("");
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold">{label}</p>
      {value && (
        <img
          src={value}
          alt={label}
          className="aspect-video max-h-56 w-full rounded-lg border border-border object-contain"
        />
      )}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setUrl(value);
            setOpen(true);
          }}
        >
          <ImagePlus />
          {value ? "Change image" : "Choose image"}
        </Button>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove ${label}`}
            onClick={() => onChange("")}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose image"
          className="fixed inset-0 z-[100] grid place-items-center bg-foreground/40 p-4"
        >
          <div className="max-h-[85dvh] w-full max-w-2xl overflow-auto rounded-lg border border-border bg-background p-5 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Choose image</h2>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label="Close image picker"
                onClick={() => setOpen(false)}
              >
                <X />
              </Button>
            </div>
            <label className="grid gap-2 text-sm">
              Image address
              <input
                aria-label="Image address"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="rounded-lg border border-border bg-background p-3"
                placeholder="https://…"
              />
            </label>
            <Button
              type="button"
              className="my-4"
              disabled={!/^https:\/\/[^\s]+$/i.test(url) && !/^\/(?!\/)/.test(url)}
              onClick={() => {
                onChange(url);
                setOpen(false);
              }}
            >
              Use image
            </Button>
            <div className="mb-4 flex items-center gap-2 border-t border-border pt-4">
              <Search className="h-4 w-4" />
              <input
                className="min-w-0 flex-1 bg-transparent p-2"
                aria-label="Search image library"
                placeholder="Search media library"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {media
                .filter((m) => m.name.toLowerCase().includes(search.toLowerCase()))
                .map((m) => (
                  <Button
                    type="button"
                    variant="outline"
                    key={m.id}
                    className="h-auto flex-col overflow-hidden p-2"
                    onClick={() => {
                      onChange(m.url);
                      setOpen(false);
                    }}
                  >
                    <img src={m.url} alt={m.alt} className="aspect-video w-full object-cover" />
                    <span className="w-full truncate text-xs">{m.name}</span>
                  </Button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
