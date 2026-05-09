import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { usePublishers } from "@/lib/publishers";
import { shortDay, dayNum, monthShort, timeRange, longMasthead } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, BadgeCheck, Share2, Ticket } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/leisure/$id")({
  component: EventPage,
});

type Event = {
  id: string;
  publisher_id: string;
  title: string;
  description: string | null;
  category: string;
  starts_at: string;
  ends_at: string | null;
  location: string;
  price_cents: number;
  ticket_url: string | null;
  cover_image_url: string | null;
  capacity: number | null;
};

function EventPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const { all: publishers } = usePublishers();
  const [e, setE] = useState<Event | null>(null);
  const [more, setMore] = useState<Event[]>([]);
  const [going, setGoing] = useState(0);
  const [interested, setInterested] = useState(0);
  const [my, setMy] = useState<"going" | "interested" | null>(null);

  const refresh = async () => {
    const { data } = await supabase.from("leisure_events").select("*").eq("id", id).maybeSingle();
    setE((data as Event) ?? null);
    if (data) {
      const { data: m } = await supabase
        .from("leisure_events").select("*")
        .eq("publisher_id", (data as Event).publisher_id).neq("id", id)
        .gte("starts_at", new Date().toISOString()).order("starts_at").limit(3);
      setMore((m ?? []) as Event[]);
      const { data: att } = await supabase.from("event_attendees").select("user_id, status").eq("event_id", id);
      const list = att ?? [];
      setGoing(list.filter((a: any) => a.status === "going").length);
      setInterested(list.filter((a: any) => a.status === "interested").length);
      const mine = user ? list.find((a: any) => a.user_id === user.id) : null;
      setMy((mine?.status as any) ?? null);
    }
  };

  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [id, user]);

  const setStatus = async (status: "going" | "interested") => {
    if (!user) return;
    if (my === status) {
      await supabase.from("event_attendees").delete().eq("event_id", id).eq("user_id", user.id);
    } else {
      await supabase.from("event_attendees").upsert({ event_id: id, user_id: user.id, status });
    }
    refresh();
  };

  if (!e) return <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Loading…</p>;

  const publisher = publishers.find((p) => p.id === e.publisher_id);
  const start = new Date(e.starts_at);

  return (
    <div>
      <Link to="/leisure" className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> All events
      </Link>

      {e.cover_image_url && (
        <div className="mt-6 border-y border-foreground/30">
          <img src={e.cover_image_url} alt="" className="aspect-[16/7] w-full object-cover" />
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[3fr_2fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">// {e.category}</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
            {e.title}
          </h1>
          {e.description && (
            <div className="mt-6 text-lg leading-relaxed text-foreground [&_p]:mt-4">
              <ReactMarkdown>{e.description}</ReactMarkdown>
            </div>
          )}

          {publisher && (
            <div className="mt-10 border-t border-border pt-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">// ORGANISED BY</p>
              <div className="mt-3 flex items-start gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center border border-foreground/30 font-serif text-lg italic text-foreground">
                  {publisher.name.charAt(0)}
                </div>
                <div>
                  <p className="inline-flex items-center gap-1.5 font-serif text-xl font-semibold text-foreground">
                    {publisher.name}
                    {publisher.verified && <BadgeCheck className="h-4 w-4 text-primary" />}
                  </p>
                  {publisher.bio && (
                    <p className="mt-1 max-w-prose text-sm text-muted-foreground">{publisher.bio}</p>
                  )}
                </div>
              </div>
              {more.length > 0 && (
                <ul className="mt-6">
                  {more.map((m) => (
                    <li key={m.id} className="border-b border-border py-3 last:border-b-0">
                      <Link to="/leisure/$id" params={{ id: m.id }} className="flex items-center justify-between gap-3">
                        <span className="font-serif text-base font-semibold text-foreground hover:underline">{m.title}</span>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground tabular-nums">
                          {shortDay(m.starts_at)} {dayNum(m.starts_at)} {monthShort(m.starts_at)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Sticky sidebar */}
        <aside>
          <div className="sticky top-16 space-y-5 border border-border bg-card p-5">
            <div>
              <p className="font-mono text-3xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
                {shortDay(start)}
              </p>
              <p className="mt-1 font-mono text-3xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
                {dayNum(start)} {monthShort(start)}
              </p>
              <p className="mt-2 font-mono text-sm text-muted-foreground tabular-nums">
                {timeRange(e.starts_at, e.ends_at)}
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {longMasthead(start)}
              </p>
            </div>
            <div className="flex items-start gap-2 text-sm text-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <span>{e.location}</span>
            </div>
            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-muted-foreground tabular-nums">
              <span>{e.price_cents === 0 ? "FREE" : `€${(e.price_cents / 100).toFixed(2)}`}</span>
              {e.capacity && <span>{going} / {e.capacity} going</span>}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant={my === "going" ? "default" : "outline"} onClick={() => setStatus("going")}>
                Going · {going}
              </Button>
              <Button size="sm" variant={my === "interested" ? "default" : "outline"} onClick={() => setStatus("interested")}>
                Interested · {interested}
              </Button>
            </div>
            {e.ticket_url && (
              <Button asChild className="w-full" size="sm">
                <a href={e.ticket_url} target="_blank" rel="noreferrer">
                  <Ticket className="mr-1.5 h-4 w-4" /> Tickets
                </a>
              </Button>
            )}
            <button
              onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Link copied"); }}
              className="inline-flex w-full items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground"
            >
              <Share2 className="h-3 w-3" /> Share
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
