import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { seedDemoIfEmpty } from "@/lib/seed-demo";
import { usePublishers, type Publisher } from "@/lib/publishers";
import { longMasthead, longCardDate, relative } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { ArrowRight, CloudSun } from "lucide-react";

export const Route = createFileRoute("/news/")({
  component: NewsList,
});

type Article = {
  id: string;
  publisher_id: string;
  title: string;
  dek: string | null;
  body: string;
  category: "news" | "opinion" | "culture" | "sports" | "science";
  hero_image_url: string | null;
  reading_minutes: number | null;
  published_at: string;
  views: number;
};

const CATEGORIES = ["all", "news", "opinion", "culture", "sports", "science"] as const;
type Cat = (typeof CATEGORIES)[number];

function NewsList() {
  const { user } = useAuth();
  const { all: publishers, mine } = usePublishers();
  const [articles, setArticles] = useState<Article[]>([]);
  const [filter, setFilter] = useState<Cat>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      await seedDemoIfEmpty(user.id);
      const { data } = await supabase
        .from("news_articles")
        .select("*")
        .order("published_at", { ascending: false });
      setArticles((data ?? []) as Article[]);
      setLoading(false);
    })();
  }, [user]);

  const pubMap = useMemo(() => {
    const m = new Map<string, Publisher>();
    publishers.forEach((p) => m.set(p.id, p));
    return m;
  }, [publishers]);

  const filtered = useMemo(
    () => (filter === "all" ? articles : articles.filter((a) => a.category === filter)),
    [articles, filter],
  );
  const cursor = publishers.find((p) => p.handle === "cursor");
  const fromCursor = articles.filter((a) => a.publisher_id === cursor?.id).slice(1, 5);
  const hero = filtered[0];
  const rest = filtered.slice(1);
  const canPublish = mine.some((p) => p.type === "newspaper");

  return (
    <div className="-mx-6 -my-8 sm:-mx-10 sm:-my-10">
      {/* Masthead */}
      <div className="border-b border-foreground/30 px-6 py-4 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 sm:flex-row sm:justify-between">
          <h1 className="font-serif text-3xl italic text-foreground">Campus Press</h1>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground tabular-nums">
            {longMasthead(new Date())} · EINDHOVEN
          </p>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground tabular-nums">
            <CloudSun className="h-3.5 w-3.5" strokeWidth={1.5} /> 11° · CLOUDY
          </div>
        </div>
      </div>

      {/* Filter row */}
      <div className="border-b border-border px-6 py-3 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <nav className="flex flex-wrap items-center gap-x-1 font-mono text-xs uppercase tracking-[0.18em]">
            {CATEGORIES.map((c, i) => (
              <span key={c} className="flex items-center">
                <button
                  onClick={() => setFilter(c)}
                  className={cn(
                    "px-1 transition-colors",
                    filter === c
                      ? "text-foreground underline decoration-foreground/40 underline-offset-4"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {c}
                </button>
                {i < CATEGORIES.length - 1 && <span className="text-muted-foreground/50">·</span>}
              </span>
            ))}
          </nav>
          {canPublish && (
            <Link
              to="/news/new"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-primary hover:underline"
            >
              Publish article <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-10 sm:px-10">
        {loading ? (
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Loading…</p>
        ) : !hero ? (
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">No articles yet.</p>
        ) : (
          <>
            <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
              {/* Hero */}
              <Link to="/news/$id" params={{ id: hero.id }} className="group block">
                <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                  {hero.hero_image_url && (
                    <img
                      src={hero.hero_image_url}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-[url('/atlas-campus.jpg')] opacity-0" />
                </div>
                <p className="mt-4 font-mono text-xs uppercase tracking-[0.22em] text-primary">
                  // {hero.category}
                </p>
                <h2 className="mt-2 font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-5xl">
                  {hero.title}
                </h2>
                {hero.dek && (
                  <p className="mt-3 max-w-prose font-serif text-xl italic leading-snug text-muted-foreground">
                    {hero.dek}
                  </p>
                )}
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground tabular-nums">
                  By {pubMap.get(hero.publisher_id)?.name ?? "—"} · {hero.reading_minutes ?? 3} min read · {relative(hero.published_at)}
                </p>
              </Link>

              {/* From Cursor sidebar */}
              <aside>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  // FROM CURSOR
                </p>
                <ul className="mt-2">
                  {fromCursor.map((a) => (
                    <li key={a.id} className="border-b border-border py-4 last:border-b-0">
                      <Link to="/news/$id" params={{ id: a.id }} className="group block">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground tabular-nums">
                          {longCardDate(a.published_at)}
                        </p>
                        <h3 className="mt-1 font-serif text-lg font-semibold leading-tight text-foreground group-hover:underline">
                          {a.title}
                        </h3>
                        {a.dek && (
                          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{a.dek}</p>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>

            {/* Secondary grid */}
            <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((a, i) => (
                <Link
                  key={a.id}
                  to="/news/$id"
                  params={{ id: a.id }}
                  className="group block border-b border-border pb-6 opacity-0"
                  style={{ animation: `fade-up 400ms ease-out ${i * 60}ms forwards` }}
                >
                  {a.hero_image_url && (
                    <div className="relative mb-3 aspect-[3/2] overflow-hidden bg-muted">
                      <img
                        src={a.hero_image_url}
                        alt=""
                        className="h-full w-full object-cover saturate-[0.6] transition-all duration-500 group-hover:saturate-100"
                      />
                    </div>
                  )}
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-primary">
                    // {a.category}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold leading-tight tracking-tight text-foreground">
                    {a.title}
                  </h3>
                  {a.dek && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{a.dek}</p>
                  )}
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground tabular-nums">
                    {pubMap.get(a.publisher_id)?.name ?? "—"} · {longCardDate(a.published_at)}
                  </p>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
