import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Eye, Search, ShoppingBag, Sparkles } from "lucide-react";
import { Link } from "@/lib/wouter-compat";
import { useProductsEnabled } from "@/hooks/use-site-settings";
import { useProducts, formatPrice } from "@/hooks/use-products";

export default function Products() {
  const { enabled: productsOn, loading: settingsLoading } = useProductsEnabled();
  if (settingsLoading) return <main className="min-h-screen" />;
  if (!productsOn) return <ProductsOff />;
  return <ProductsInner />;
}

function ProductsInner() {
  const { data = [], isLoading } = useProducts();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const cats = useMemo(() => ["All", ...Array.from(new Set(data.map((p) => p.category)))], [data]);
  const list = data.filter((p) => (cat === "All" || p.category === cat) && (p.name + p.tagline).toLowerCase().includes(q.toLowerCase()));

  return (
    <main>
      <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a0a10] via-[#2d0a15] to-[#0d0a1a]" />
        <div className="aurora-orb left-[10%] top-[15%] h-80 w-80 bg-primary/40" />
        <div className="aurora-orb bottom-0 right-[10%] h-72 w-72 bg-primary/25" style={{ animationDelay: "-6s" }} />
        <div className="relative mx-auto max-w-4xl px-4 text-center text-white">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm text-primary"><Sparkles className="h-4 w-4" />MetaEdge Creatives Store</span>
          <h1 className="mt-6 text-4xl font-bold sm:text-6xl">Premium <span className="text-primary">templates</span>, ready to launch</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/70">Professionally designed website templates you can make your own in minutes.</p>
          <div className="mx-auto mt-8 flex max-w-md items-center gap-2 rounded-full glass-dark px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-white/60" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search templates..." aria-label="Search templates" className="w-full bg-transparent text-white placeholder:text-white/50 outline-hidden" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {cats.length > 1 && (
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`rounded-full px-5 py-2 text-sm font-semibold transition ${cat === c ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30" : "glass-card text-muted-foreground"}`}>{c}</button>
            ))}
          </div>
        )}
        {isLoading ? (
          <p className="text-center text-muted-foreground">Loading products...</p>
        ) : list.length === 0 ? (
          <div className="mx-auto max-w-md rounded-3xl glass-card p-10 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-primary" />
            <h2 className="mt-4 text-xl font-bold">New templates coming soon</h2>
            <p className="mt-2 text-muted-foreground">We're polishing our first templates. Check back shortly.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p, i) => (
              <motion.article key={p.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.08 }} className="group overflow-hidden rounded-3xl glass-card transition-transform hover:-translate-y-1" data-testid={`product-${p.slug}`}>
                <Link href={`/products/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-muted">
                  {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><ShoppingBag className="h-10 w-10" /></div>}
                  {p.sale_price !== null && p.price !== null && <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Sale</span>}
                </Link>
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">{p.category}</p>
                  <Link href={`/products/${p.slug}`}><h3 className="mt-1 text-lg font-bold text-foreground">{p.name}</h3></Link>
                  {p.tagline && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.tagline}</p>}
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold text-foreground">{formatPrice(p.sale_price ?? p.price)}</span>
                      {p.sale_price !== null && p.price !== null && <span className="text-sm text-muted-foreground line-through">{formatPrice(p.price)}</span>}
                    </div>
                    <div className="flex gap-2">
                      {p.demo_url && <a href={p.demo_url} target="_blank" rel="noreferrer" aria-label="Live preview" className="rounded-full border border-border p-2 text-muted-foreground hover:text-primary"><Eye className="h-4 w-4" /></a>}
                      <Link href={`/products/${p.slug}`} className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">View <ArrowUpRight className="h-4 w-4" /></Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export function ProductsOff() {
  return (
    <main className="mx-auto max-w-xl px-4 pt-40 pb-24 text-center">
      <h1 className="text-3xl font-bold">Our template store is coming soon</h1>
      <p className="mt-4 text-muted-foreground">We're getting our templates ready. Check back shortly or get in touch.</p>
      <Link href="/contact" className="mt-8 inline-block rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Contact us</Link>
    </main>
  );
}
