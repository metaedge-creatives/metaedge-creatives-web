import { useMemo, useState } from "react";
import { Search, Plus, Minus, ArrowRight, MessageCircle, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/wouter-compat";
import { useFaqs } from "@/hooks/use-content";
import GlossyHero from "@/components/GlossyHero";
import { usePageMeta } from "@/hooks/use-page-meta";
export default function FAQs() {
  usePageMeta("faqs");
  const { data: faqs = [], isLoading, isError, refetch } = useFaqs();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const shown = useMemo(
    () =>
      faqs.filter((f) => `${f.question} ${f.answer}`.toLowerCase().includes(query.toLowerCase())),
    [faqs, query],
  );
  return (
    <div className="relative overflow-x-clip pt-16 sm:pt-24">
      <GlossyHero
        eyebrow="Answers, without the guesswork"
        icon={<HelpCircle className="h-4 w-4 text-primary" />}
        title="Frequently asked"
        accent="questions."
        subtitle="A closer look at our services, our process, and what working together feels like."
      >
        <label data-no-gloss className="flex w-full max-w-lg items-center gap-3 rounded-full border border-white/20 bg-white/10 px-5 backdrop-blur-md transition-colors focus-within:border-primary/70 focus-within:bg-white/15">
          <Search className="h-5 w-5 shrink-0 text-primary" />
          <input
            type="search"
            aria-label="Search questions"
            placeholder="What would you like to know?"
            className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-white placeholder:text-white/55 outline-hidden"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </GlossyHero>
      <section className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-8 lg:py-16">
        <aside className="lg:sticky lg:top-28">
          <p className="mb-4 text-xs font-semibold uppercase text-muted-foreground">
            A conversation starts here
          </p>
          <h2 className="text-2xl font-bold">
            Your next project,
            <br />
            made clearer.
          </h2>
          <p className="my-5 text-sm leading-relaxed text-muted-foreground">
            Tell us what you have in mind. We’ll help you find the right way forward.
          </p>
          <Button asChild variant="outline">
            <Link href="/contact">
              <MessageCircle />
              Talk to our team
              <ArrowRight />
            </Link>
          </Button>
        </aside>
        <div className="min-w-0">
          {isLoading ? (
            <p className="py-12 text-muted-foreground">Loading questions…</p>
          ) : isError ? (
            <div role="alert">
              <p>Questions could not be loaded.</p>
              <Button variant="outline" onClick={() => void refetch()}>
                Retry
              </Button>
            </div>
          ) : shown.length === 0 ? (
            <div className="border-y border-border py-12">
              <h3 className="text-xl font-semibold">No matching questions</h3>
              <Button variant="ghost" className="mt-3" onClick={() => setQuery("")}>
                Clear search
              </Button>
            </div>
          ) : (
            shown.map((f, i) => (
              <article
                key={f.id}
                className={`border-b border-border ${open === f.id ? "bg-card" : ""}`}
              >
                <Button
                  variant="ghost"
                  aria-expanded={open === f.id}
                  aria-controls={`answer-${f.id}`}
                  className="h-auto w-full justify-between gap-5 whitespace-normal px-3 py-6 text-left text-base font-semibold sm:px-5 sm:text-lg"
                  data-testid={`faq-toggle-${i}`}
                  onClick={() => setOpen(open === f.id ? null : f.id)}
                >
                  <span className="min-w-0">{f.question}</span>
                  {open === f.id ? (
                    <Minus className="text-primary" />
                  ) : (
                    <Plus className="text-primary" />
                  )}
                </Button>
                {open === f.id && (
                  <div
                    id={`answer-${f.id}`}
                    className="px-3 pb-6 text-base leading-relaxed text-muted-foreground sm:px-5"
                  >
                    {f.answer}
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </section>
      <section className="border-y border-border bg-secondary">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-10 sm:px-6 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold">Something else on your mind?</h2>
            <p className="mt-2 text-muted-foreground">We’re happy to talk through the details.</p>
          </div>
          <Button asChild>
            <Link href="/contact">
              Get in touch
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
