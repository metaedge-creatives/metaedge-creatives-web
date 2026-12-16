import EmailCenter from "@/components/admin/EmailCenter";
import WebsiteLeads from "@/components/admin/WebsiteLeads";
import WebsiteConnection from "@/components/admin/WebsiteConnection";
import ResumeLibrary from "@/components/admin/ResumeLibrary";
import AdminSettings from "@/components/admin/AdminSettings";
import ImagePicker from "@/components/editor/ImagePicker";
import { Button } from "@/components/ui/button";
import { Plus, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@/lib/wouter-compat";
import { supabase } from "@/integrations/supabase/client";
import { useClientAuth } from "@/hooks/use-client-auth";
import { categories } from "@/data/portfolio";
import {
  useProductsEnabled,
  setProductsEnabled,
  useInvalidateSettings,
} from "@/hooks/use-site-settings";
import { field } from "./AuthForm";
import AdminLogin, { AdminScreen } from "./AdminLogin";
import { AdminShell, Overview } from "@/components/admin/AdminShell";
import WebsiteEditor from "@/components/builder/WebsiteEditor";
import { BlogManager, FaqManager } from "@/components/admin/ContentManagers";
import { ApplicationManager, CareerWorkspace } from "@/components/admin/ApplicationManager";
import { BackupManager } from "@/components/admin/BackupManager";
import { NotificationCenter } from "@/components/admin/NotificationCenter";

const glass = "rounded-lg border border-border bg-card shadow-sm";

export default function Admin() {
  const { user, isLoading, logout } = useClientAuth();
  if (isLoading)
    return (
      <AdminScreen>
        <p className="text-center text-sm text-muted-foreground">Loading...</p>
      </AdminScreen>
    );
  if (!user) return <AdminLogin />;
  if (!user.isAdmin)
    return (
      <AdminScreen>
        <h1 className="text-2xl font-bold text-foreground">No admin access</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You're signed in as {user.email}, which isn't an admin account.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => {
              void logout();
            }}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Sign in as admin
          </button>
          <Link
            href="/client/dashboard"
            className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted"
          >
            Go to client portal
          </Link>
        </div>
      </AdminScreen>
    );
  return (
    <AdminShell email={user.email ?? ""}>
      {(section, go, editor, goEditor) =>
        ({
          overview: <Overview go={go} />,
          chats: <Chats />,
          projects: <Projects />,
          products: <Products />,
          pages: <WebsiteEditor section={editor} go={goEditor} />,
          emails: <EmailCenter />,
          submissions: <WebsiteLeads />,
          leads: <WebsiteLeads />,
          "job-applicants": <ApplicationManager scope="job" />,
          applicants: <ApplicationManager scope="general" />,
          resumes: <ResumeLibrary />,
          connection: <WebsiteConnection />,
          notifications: <NotificationCenter openEmailStudio={() => go("emails")} />,
          backups: <BackupManager />,
          blog: <BlogManager />,
          careers: <CareerWorkspace />,
          faqs: <FaqManager />,
          settings: (
            <AdminSettings
              website={() => {
                go("pages");
                goEditor("header");
              }}
            >
              <ProductsSwitch />
            </AdminSettings>
          ),
        })[section]
      }
    </AdminShell>
  );
}

function SettingsPanel() {
  return (
    <div className="space-y-4">
      <ProductsSwitch />
    </div>
  );
}

function Chats() {
  const qc = useQueryClient();
  const [active, setActive] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const convs = useQuery({
    queryKey: ["admin_convs"],
    refetchInterval: 5000,
    queryFn: async () =>
      (
        await supabase
          .from("chat_conversations")
          .select("*")
          .order("last_message_at", { ascending: false })
          .limit(200)
      ).data ?? [],
  });
  const msgs = useQuery({
    queryKey: ["admin_msgs", active],
    enabled: !!active,
    refetchInterval: 3000,
    queryFn: async () =>
      (
        await supabase
          .from("chat_messages")
          .select("*")
          .eq("conversation_id", active!)
          .order("created_at")
      ).data ?? [],
  });
  const send = useMutation({
    mutationFn: async (body: string) => {
      const { error } = await supabase
        .from("chat_messages")
        .insert({ conversation_id: active!, sender: "admin", body });
      if (error) throw error;
    },
    onSuccess: () => {
      setReply("");
      qc.invalidateQueries({ queryKey: ["admin_msgs", active] });
      qc.invalidateQueries({ queryKey: ["admin_convs"] });
    },
  });
  const conv = convs.data?.find((c) => c.id === active);
  useEffect(() => {
    if (!active && convs.data?.[0]) setActive(convs.data[0].id);
  }, [convs.data, active]);

  return (
    <div className="grid gap-4 md:grid-cols-[320px_minmax(0,1fr)]">
      <div className={`${glass} max-h-[600px] overflow-y-auto p-2`}>
        {convs.data?.length === 0 && (
          <p className="p-4 text-sm text-muted-foreground">
            No chats yet. They'll appear here when visitors open the chat.
          </p>
        )}
        {convs.data?.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(c.id)}
            className={`block w-full rounded-2xl p-3 text-left ${active === c.id ? "bg-primary/10" : "hover:bg-muted"}`}
          >
            <p className="truncate font-semibold">{c.visitor_name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {c.visitor_email} · {c.visitor_phone}
            </p>
            <p className="text-xs text-muted-foreground">
              {new Date(c.last_message_at).toLocaleString()}
            </p>
          </button>
        ))}
      </div>
      <div className={`${glass} flex h-[600px] flex-col`}>
        {conv ? (
          <>
            <div className="border-b border-border/50 p-4">
              <p className="font-semibold">{conv.visitor_name}</p>
              <p className="text-xs text-muted-foreground">
                {conv.visitor_email} · {conv.visitor_phone}
                {conv.page ? ` · from ${conv.page}` : ""}
              </p>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {msgs.data?.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${m.sender === "admin" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"}`}
                >
                  {m.body}
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (reply.trim()) send.mutate(reply.trim());
              }}
              className="flex gap-2 border-t border-border/50 p-3"
            >
              <input
                aria-label="Reply"
                placeholder="Write a reply..."
                className={field}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
              <button
                disabled={send.isPending}
                className="rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Send
              </button>
            </form>
          </>
        ) : (
          <p className="m-auto text-sm text-muted-foreground">Pick a chat on the left.</p>
        )}
      </div>
    </div>
  );
}

const empty = {
  title: "",
  category: categories.find((c) => c !== "All") ?? "Web Development",
  client: "",
  industry: "",
  summary: "",
  overview: "",
  challenge: "",
  solution: "",
  results: "",
  image_url: "",
  gallery: "",
  technologies: "",
  features: "",
  live_url: "",
  duration: "",
  year: "",
  published: true,
};
const lines = (s: string) =>
  s
    .split(/\n|,/)
    .map((x) => x.trim())
    .filter(Boolean);
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

function Projects() {
  const qc = useQueryClient();
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const list = useQuery({
    queryKey: ["admin_projects"],
    queryFn: async () =>
      (
        await supabase
          .from("portfolio_projects")
          .select("*")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin_projects"] });
    qc.invalidateQueries({ queryKey: ["portfolio_projects"] });
  };
  const save = useMutation({
    mutationFn: async () => {
      const row = {
        ...f,
        slug: slugify(f.title),
        client: f.client || null,
        industry: f.industry || null,
        image_url: f.image_url || null,
        live_url: f.live_url || null,
        duration: f.duration || null,
        year: f.year || null,
        gallery: lines(f.gallery),
        technologies: lines(f.technologies),
        features: f.features
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
      };
      const { error } = editId
        ? await supabase.from("portfolio_projects").update(row).eq("id", editId)
        : await supabase.from("portfolio_projects").insert(row);
      if (error) throw error;
    },
    onSuccess: () => {
      setF(empty);
      setEditId(null);
      setErr("");
      refresh();
    },
    onError: (e: Error) =>
      setErr(
        e.message.includes("duplicate")
          ? "A project with this title already exists."
          : "Could not save the project.",
      ),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("portfolio_projects").delete().eq("id", id);
    },
    onSuccess: refresh,
  });
  const set =
    (k: keyof typeof empty) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setF({ ...f, [k]: e.target.value });
  const area = `${field} min-h-[90px]`;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
        className={`${glass} grid gap-3 p-6 sm:grid-cols-2`}
      >
        <h2 className="text-xl font-bold sm:col-span-2">
          {editId ? "Edit project" : "Add a new project"}
        </h2>
        <input
          required
          aria-label="Project title"
          placeholder="Project title *"
          className={field}
          value={f.title}
          onChange={set("title")}
        />
        <select
          aria-label="Category"
          className={field}
          value={f.category}
          onChange={set("category")}
        >
          {categories
            .filter((c) => c !== "All")
            .map((c) => (
              <option key={c}>{c}</option>
            ))}
        </select>
        <input
          aria-label="Client name"
          placeholder="Client name"
          className={field}
          value={f.client}
          onChange={set("client")}
        />
        <input
          aria-label="Industry"
          placeholder="Industry"
          className={field}
          value={f.industry}
          onChange={set("industry")}
        />
        <input
          aria-label="Duration"
          placeholder="Duration (e.g. 3 Months)"
          className={field}
          value={f.duration}
          onChange={set("duration")}
        />
        <input
          aria-label="Year"
          placeholder="Year"
          className={field}
          value={f.year}
          onChange={set("year")}
        />
        <input
          aria-label="Cover image link"
          placeholder="Cover image link (https://...)"
          className={`${field} sm:col-span-2`}
          value={f.image_url}
          onChange={set("image_url")}
        />
        <input
          aria-label="Live project link"
          placeholder="Live project link (https://...)"
          className={`${field} sm:col-span-2`}
          value={f.live_url}
          onChange={set("live_url")}
        />
        <textarea
          required
          aria-label="Short summary"
          placeholder="Short summary *"
          className={`${area} sm:col-span-2`}
          value={f.summary}
          onChange={set("summary")}
        />
        <textarea
          aria-label="Full overview"
          placeholder="Full overview"
          className={`${area} sm:col-span-2`}
          value={f.overview}
          onChange={set("overview")}
        />
        <textarea
          aria-label="Challenge"
          placeholder="The challenge"
          className={area}
          value={f.challenge}
          onChange={set("challenge")}
        />
        <textarea
          aria-label="Solution"
          placeholder="Our solution"
          className={area}
          value={f.solution}
          onChange={set("solution")}
        />
        <textarea
          aria-label="Results"
          placeholder="Results"
          className={`${area} sm:col-span-2`}
          value={f.results}
          onChange={set("results")}
        />
        <textarea
          aria-label="Key features"
          placeholder="Key features (one per line)"
          className={area}
          value={f.features}
          onChange={set("features")}
        />
        <textarea
          aria-label="Technologies"
          placeholder="Technologies (comma separated)"
          className={area}
          value={f.technologies}
          onChange={set("technologies")}
        />
        <textarea
          aria-label="Gallery image links"
          placeholder="More image links (one per line)"
          className={`${area} sm:col-span-2`}
          value={f.gallery}
          onChange={set("gallery")}
        />
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={f.published}
            onChange={(e) => setF({ ...f, published: e.target.checked })}
          />{" "}
          Show on website
        </label>
        {err && <p className="text-sm text-destructive sm:col-span-2">{err}</p>}
        <div className="flex gap-2 sm:col-span-2">
          <button
            disabled={save.isPending}
            className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground"
          >
            {save.isPending ? "Saving..." : editId ? "Save changes" : "Add project"}
          </button>
          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setF(empty);
              }}
              className="rounded-xl border border-border px-6 py-3"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
      <div className={`${glass} max-h-[900px] overflow-y-auto p-4`}>
        <h2 className="mb-3 font-bold">Your added projects</h2>
        {list.data?.length === 0 && (
          <p className="text-sm text-muted-foreground">
            None yet. Projects you add show at the top of the portfolio.
          </p>
        )}
        {list.data?.map((p) => (
          <div key={p.id} className="mb-2 rounded-2xl border border-border/60 p-3">
            <p className="font-semibold">{p.title}</p>
            <p className="text-xs text-muted-foreground">
              {p.category}
              {p.published ? "" : " · hidden"}
            </p>
            <div className="mt-2 flex gap-3 text-xs">
              <Link href={`/portfolio/${p.slug}`} className="text-primary">
                View
              </Link>
              <button
                onClick={() => {
                  setEditId(p.id);
                  setF({
                    ...empty,
                    ...p,
                    client: p.client ?? "",
                    industry: p.industry ?? "",
                    image_url: p.image_url ?? "",
                    live_url: p.live_url ?? "",
                    duration: p.duration ?? "",
                    year: p.year ?? "",
                    gallery: p.gallery.join("\n"),
                    technologies: p.technologies.join(", "),
                    features: p.features.join("\n"),
                  });
                }}
                className="text-foreground"
              >
                Edit
              </button>
              <button
                onClick={() => {
                  if (confirm(`Delete "${p.title}"?`)) remove.mutate(p.id);
                }}
                className="text-destructive"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const emptyProduct = {
  name: "",
  tagline: "",
  description: "",
  category: "Template",
  price: "",
  sale_price: "",
  image_url: "",
  demo_url: "",
  buy_url: "",
  features: "",
  published: true,
};

function Products() {
  const qc = useQueryClient();
  const [f, setF] = useState(emptyProduct);
  const [creating, setCreating] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const list = useQuery({
    queryKey: ["admin_products"],
    queryFn: async () =>
      (await supabase.from("products").select("*").order("created_at", { ascending: false }))
        .data ?? [],
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin_products"] });
    qc.invalidateQueries({ queryKey: ["products"] });
  };
  const num = (v: string) => (v.trim() === "" ? null : Number(v));
  const save = useMutation({
    mutationFn: async () => {
      const row = {
        name: f.name,
        slug: slugify(f.name),
        tagline: f.tagline,
        description: f.description,
        category: f.category || "Template",
        price: num(f.price),
        sale_price: num(f.sale_price),
        image_url: f.image_url || null,
        demo_url: f.demo_url || null,
        buy_url: f.buy_url || null,
        features: f.features
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        published: f.published,
      };
      const { error } = editId
        ? await supabase.from("products").update(row).eq("id", editId)
        : await supabase.from("products").insert(row);
      if (error) throw error;
    },
    onSuccess: () => {
      setCreating(false);
      setF(emptyProduct);
      setEditId(null);
      setErr("");
      refresh();
    },
    onError: (e: Error) =>
      setErr(
        e.message.includes("duplicate")
          ? "A product with this name already exists."
          : "Could not save the product.",
      ),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("products").delete().eq("id", id);
    },
    onSuccess: refresh,
  });
  const set =
    (k: keyof typeof emptyProduct) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setF({ ...f, [k]: e.target.value });
  const area = `${field} min-h-[90px]`;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <ShoppingBag />
          Products
        </h1>
        <Button
          onClick={() => {
            setCreating(true);
            setEditId(null);
            setF(emptyProduct);
          }}
        >
          <Plus />
          Add product
        </Button>
      </div>
      <ProductsSwitch />
      <div
        className={`grid gap-6 ${creating || editId ? "lg:grid-cols-[minmax(0,1fr)_360px]" : ""}`}
      >
        {(creating || editId) && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate();
            }}
            className={`${glass} grid gap-3 p-6 sm:grid-cols-2`}
          >
            <h2 className="text-xl font-bold sm:col-span-2">
              {editId ? "Edit product" : "Add a new product"}
            </h2>
            <input
              required
              aria-label="Product name"
              placeholder="Product name *"
              className={field}
              value={f.name}
              onChange={set("name")}
            />
            <input
              aria-label="Product category"
              placeholder="Category (e.g. Business, Portfolio)"
              className={field}
              value={f.category}
              onChange={set("category")}
            />
            <input
              aria-label="Price"
              type="number"
              step="0.01"
              min="0"
              placeholder="Price in USD (empty = free)"
              className={field}
              value={f.price}
              onChange={set("price")}
            />
            <input
              aria-label="Sale price"
              type="number"
              step="0.01"
              min="0"
              placeholder="Sale price (optional)"
              className={field}
              value={f.sale_price}
              onChange={set("sale_price")}
            />
            <input
              aria-label="Short tagline"
              placeholder="Short tagline"
              className={`${field} sm:col-span-2`}
              value={f.tagline}
              onChange={set("tagline")}
            />
            <div className="sm:col-span-2">
              <ImagePicker
                label="Product featured image"
                value={f.image_url}
                onChange={(image_url) => setF({ ...f, image_url })}
              />
            </div>
            <input
              aria-label="Product image link"
              placeholder="Cover image link (https://...)"
              className={`${field} sm:col-span-2`}
              value={f.image_url}
              onChange={set("image_url")}
            />
            <input
              aria-label="Live demo link"
              placeholder="Live demo link (https://...)"
              className={`${field} sm:col-span-2`}
              value={f.demo_url}
              onChange={set("demo_url")}
            />
            <input
              aria-label="Buy link"
              placeholder="Buy / checkout link (empty = goes to contact form)"
              className={`${field} sm:col-span-2`}
              value={f.buy_url}
              onChange={set("buy_url")}
            />
            <textarea
              aria-label="Product description"
              placeholder="Full description"
              className={`${area} sm:col-span-2`}
              value={f.description}
              onChange={set("description")}
            />
            <textarea
              aria-label="Product features"
              placeholder="What's included (one per line)"
              className={`${area} sm:col-span-2`}
              value={f.features}
              onChange={set("features")}
            />
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={f.published}
                onChange={(e) => setF({ ...f, published: e.target.checked })}
              />{" "}
              Show on website
            </label>
            {err && <p className="text-sm text-destructive sm:col-span-2">{err}</p>}
            <div className="flex gap-2 sm:col-span-2">
              <button
                disabled={save.isPending}
                className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground"
              >
                {save.isPending ? "Saving..." : editId ? "Save changes" : "Add product"}
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={() => {
                    setCreating(false);
                    setEditId(null);
                    setF(emptyProduct);
                  }}
                  className="rounded-xl border border-border px-6 py-3"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
        <div className={`${glass} max-h-[900px] overflow-y-auto p-4`}>
          <h2 className="mb-3 font-bold">Your products</h2>
          {list.data?.length === 0 && (
            <p className="text-sm text-muted-foreground">
              None yet. Products you add appear on the Products page.
            </p>
          )}
          {list.data?.map((p) => (
            <div key={p.id} className="mb-2 rounded-2xl border border-border/60 p-3">
              {p.image_url && (
                <img
                  src={p.image_url}
                  alt={p.name}
                  className="mb-3 aspect-video w-full rounded-lg object-cover"
                />
              )}
              <p className="font-semibold">{p.name}</p>
              <p className="text-xs text-muted-foreground">
                {p.category} · {p.price === null ? "Free" : `$${p.sale_price ?? p.price}`}
                {p.published ? "" : " · hidden"}
              </p>
              <div className="mt-2 flex gap-3 text-xs">
                <Link href={`/products/${p.slug}`} className="text-primary">
                  View
                </Link>
                <button
                  onClick={() => {
                    setCreating(true);
                    setEditId(p.id);
                    setF({
                      name: p.name,
                      tagline: p.tagline,
                      description: p.description,
                      category: p.category,
                      price: p.price === null ? "" : String(p.price),
                      sale_price: p.sale_price === null ? "" : String(p.sale_price),
                      image_url: p.image_url ?? "",
                      demo_url: p.demo_url ?? "",
                      buy_url: p.buy_url ?? "",
                      features: p.features.join("\n"),
                      published: p.published,
                    });
                  }}
                  className="text-foreground"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Delete "${p.name}"?`)) remove.mutate(p.id);
                  }}
                  className="text-destructive"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductsSwitch() {
  const { enabled, loading } = useProductsEnabled();
  const invalidate = useInvalidateSettings();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function toggle() {
    setBusy(true);
    setErr("");
    try {
      await setProductsEnabled(!enabled);
      invalidate();
    } catch {
      setErr("Could not change this setting.");
    }
    setBusy(false);
  }
  return (
    <div className={`${glass} flex flex-wrap items-center justify-between gap-4 p-5`}>
      <div className="min-w-0">
        <h2 className="text-lg font-bold">Products section on the website</h2>
        <p className="text-sm text-muted-foreground">
          {enabled
            ? "Visible: visitors see Products in the menu and can open the store."
            : 'Hidden: the menu link is gone and the store shows "coming soon".'}
        </p>
        {err && <p className="text-sm text-destructive">{err}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="Show Products section"
        disabled={busy || loading}
        onClick={toggle}
        className={`relative h-8 w-14 shrink-0 rounded-full transition ${enabled ? "bg-primary" : "bg-muted-foreground/30"} disabled:opacity-60`}
      >
        <span
          className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${enabled ? "left-7" : "left-1"}`}
        />
      </button>
    </div>
  );
}
