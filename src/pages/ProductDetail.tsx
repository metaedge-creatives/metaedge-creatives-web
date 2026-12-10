import { ArrowLeft, CheckCircle2, Eye, ShoppingCart } from "lucide-react";
import { Link } from "@/lib/wouter-compat";
import { useProductsEnabled } from "@/hooks/use-site-settings";
import { ProductsOff } from "./Products";
import { useProducts, formatPrice } from "@/hooks/use-products";

export default function ProductDetail({ slug }: { slug: string }) {
  const { enabled: productsOn, loading: settingsLoading } = useProductsEnabled();
  if (settingsLoading) return <main className="min-h-screen" />;
  if (!productsOn) return <ProductsOff />;
  return <ProductDetailInner slug={slug} />;
}

function ProductDetailInner({ slug }: { slug: string }) {
  const { data, isLoading } = useProducts();
  const p = data?.find((x) => x.slug === slug);
  if (isLoading) return <main className="pt-40 pb-20 text-center text-muted-foreground">Loading...</main>;
  if (!p) return <main className="pt-40 pb-20 text-center"><h1 className="text-2xl font-bold">Product not found</h1><Link href="/products" className="mt-4 inline-block text-primary">Back to products</Link></main>;
  const buy = p.buy_url || `/contact?product=${encodeURIComponent(p.name)}`;
  return (
    <main className="mx-auto max-w-6xl px-4 pt-32 pb-20 sm:px-6">
      <Link href="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" />All products</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="overflow-hidden rounded-3xl glass-card">
          {p.image_url && <img src={p.image_url} alt={p.name} className="w-full object-cover" />}
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">{p.category}</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{p.name}</h1>
          {p.tagline && <p className="mt-3 text-lg text-muted-foreground">{p.tagline}</p>}
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-4xl font-bold">{formatPrice(p.sale_price ?? p.price)}</span>
            {p.sale_price !== null && p.price !== null && <span className="text-lg text-muted-foreground line-through">{formatPrice(p.price)}</span>}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={buy} target={p.buy_url ? "_blank" : undefined} rel="noreferrer" className="shine inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/30"><ShoppingCart className="h-4 w-4" />{p.buy_url ? "Buy now" : "Get this template"}</a>
            {p.demo_url && <a href={p.demo_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3 font-semibold"><Eye className="h-4 w-4" />Live preview</a>}
          </div>
          {p.features.length > 0 && (
            <ul className="mt-8 space-y-2">
              {p.features.map((f) => <li key={f} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />{f}</li>)}
            </ul>
          )}
        </div>
      </div>
      {p.description && <div className="mt-12 whitespace-pre-line rounded-3xl glass-card p-8 leading-relaxed text-muted-foreground">{p.description}</div>}
    </main>
  );
}
