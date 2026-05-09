import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { usePublishers, type Publisher } from "@/lib/publishers";
import { longMasthead, relative } from "@/lib/dates";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/news/$id")({
  component: ArticlePage,
});

type Article = {
  id: string;
  publisher_id: string;
  title: string;
  dek: string | null;
  body: string;
  category: string;
  hero_image_url: string | null;
  reading_minutes: number | null;
  published_at: string;
};

function ArticlePage() {
  const { id } = Route.useParams();
  const [a, setA] = useState<Article | null>(null);
  const [more, setMore] = useState<Article[]>([]);
  const { all: publishers } = usePublishers();
  const publisher = a ? publishers.find((p) => p.id === a.publisher_id) : undefined;

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("news_articles").select("*").eq("id", id).maybeSingle();
      setA((data as Article) ?? null);
      if (data) {
        const { data: m } = await supabase
          .from("news_articles")
          .select("*")
          .eq("publisher_id", (data as Article).publisher_id)
          .neq("id", id)
          .order("published_at", { ascending: false })
          .limit(3);
        setMore((m ?? []) as Article[]);
      }
    })();
  }, [id]);

  if (!a) {
    return (
      <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Loading…</p>
    );
  }

  const [first, ...restParas] = a.body.split(/\n\n+/);

  return (
    <article className="mx-auto max-w-2xl">
      <Link
        to="/news"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All articles
      </Link>

      <p className="mt-8 font-mono text-xs uppercase tracking-[0.22em] text-primary">// {a.category}</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-5xl">
        {a.title}
      </h1>
      {a.dek && (
        <p className="mt-4 font-serif text-xl italic leading-snug text-muted-foreground">{a.dek}</p>
      )}
      <p className="mt-5 border-y border-border py-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground tabular-nums">
        By {publisher?.name ?? "—"} · {a.reading_minutes ?? 3} min read · {longMasthead(a.published_at)} · {relative(a.published_at)}
      </p>

      {a.hero_image_url && (
        <figure className="mt-8">
          <img src={a.hero_image_url} alt="" className="aspect-[16/9] w-full object-cover" />
          <figcaption className="mt-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Photograph: {publisher?.name ?? "Campus Press"}
          </figcaption>
        </figure>
      )}

      <div className="mt-10 font-serif text-lg leading-relaxed text-foreground">
        <p>
          <span className="float-left mr-2 mt-1 font-serif text-7xl leading-none">{first.charAt(0)}</span>
          {first.slice(1)}
        </p>
        {restParas.map((p, i) => (
          <div key={i} className="mt-5 [&_strong]:font-semibold">
            <ReactMarkdown>{p}</ReactMarkdown>
          </div>
        ))}
      </div>

      <footer className="mt-16 border-t border-border pt-8">
        {publisher && (
          <PublisherBlock publisher={publisher} />
        )}
        {more.length > 0 && (
          <div className="mt-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              // MORE FROM {publisher?.name?.toUpperCase()}
            </p>
            <ul className="mt-3">
              {more.map((m) => (
                <li key={m.id} className="border-b border-border py-3 last:border-b-0">
                  <Link
                    to="/news/$id"
                    params={{ id: m.id }}
                    className="font-serif text-lg font-semibold leading-tight text-foreground hover:underline"
                  >
                    {m.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </footer>
    </article>
  );
}

function PublisherBlock({ publisher }: { publisher: Publisher }) {
  return (
    <div className="flex items-start gap-4">
      <div className="grid h-12 w-12 shrink-0 place-items-center border border-foreground/30 font-serif text-lg italic text-foreground">
        {publisher.name.charAt(0)}
      </div>
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Published by
        </p>
        <p className="font-serif text-xl font-semibold text-foreground">{publisher.name}</p>
        {publisher.bio && (
          <p className="mt-1 max-w-prose text-sm text-muted-foreground">{publisher.bio}</p>
        )}
      </div>
    </div>
  );
}
