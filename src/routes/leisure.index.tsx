import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { addDays, format, isSameDay, startOfWeek, endOfWeek } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { seedDemoIfEmpty } from "@/lib/seed-demo";
import { usePublishers, type Publisher } from "@/lib/publishers";
import { shortDay, dayNum, monthShort, timeRange, matchesTime, type TimeFilter } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { ArrowRight, MapPin, BadgeCheck } from "lucide-react";

export const Route = createFileRoute("/leisure/")({
  component: LeisureList,
});

type Event = {
  id: string;
  publisher_id: string;
  title: string;
  description: string | null;
  category: "association" | "party" | "cinema" | "music" | "sports" | "talk" | "other";
  starts_at: string;
  ends_at: string | null;
  location: string;
  building_id: string | null;
  price_cents: number;
  ticket_url: string | null;
  cover_image_url: string | null;
  capacity: number | null;
};

const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
];
const CAT_FILTERS = ["all", "association", "cinema", "party", "music", "sports", "talk"] as const;
type CatFilter = (typeof CAT_FILTERS)[number];

function priceLabel(cents: number) {
  return cents === 0 ? "FREE" : `€${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

function LeisureList() {
  const { user } = useAuth();
  const { all: publishers, mine } = usePublishers();
  const [events, setEvents] = useState<Event[]>([]);
  const [time, setTime] = useState<TimeFilter>("all");
  const [cat, setCat] = useState<CatFilter>("all");
  const [loading, setLoading] = useState(true);
  const [going, setGoing] = useState<Map<string, number>>(new Map());

  useEffect(() => {
    if (!user) return;
    (async () => {
      await seedDemoIfEmpty(user.id);
      const { data } = await supabase
        .from("leisure_events")
        .select("*")
        .order("starts_at", { ascending: true });
      setEvents((data ?? []) as Event[]);
      const { data: att } = await supabase
        .from("event_attendees")
        .select("event_id, status")
        .eq("status", "going");
      const m = new Map<string, number>();
      (att ?? []).forEach((a: any) => m.set(a.event_id, (m.get(a.event_id) ?? 0) + 1));
      setGoing(m);
      setLoading(false);
    })();
  }, [user]);

  const pubMap = useMemo(() => {
    const m = new Map<string, Publisher>();
    publishers.forEach((p) => m.set(p.id, p));
    return m;
  }, [publishers]);

  const filtered = useMemo(
    () =>
      events.filter(
        (e) =>
          matchesTime(e.starts_at, time) &&
          (cat === "all" || e.category === cat || (cat === "party" && e.category === "party")),
      ),
    [events, time, cat],
  );

  const featured = filtered[0];
  const grid = filtered.slice(1);
  const canSubmit = mine.length > 0;
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
  const weekRange = `${format(weekStart, "d MMM").toUpperCase()} – ${format(weekEnd, "d MMM").toUpperCase()}`;

  return (
    <div>
      {/* Header */}
      <div className="mb-8 border-b border-border pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground tabular-nums">
              // THIS WEEK · {weekRange}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              What's on.
            </h1>
            <p className="mt-3 max-w-prose text-base text-muted-foreground">
              Associations, cinema, parties, talks. Curated by the people running them.
            </p>
          </div>
          {canSubmit && (
            <Link
              to="/leisure/new"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-primary hover:underline"
            >
              Submit event <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="mb-8 space-y-2">
        <FilterRow
          options={TIME_FILTERS.map((t) => ({ value: t.value, label: t.label }))}
          value={time}
          onChange={(v) => setTime(v as TimeFilter)}
        />
        <FilterRow
          options={CAT_FILTERS.map((c) => ({ value: c, label: c }))}
          value={cat}
          onChange={(v) => setCat(v as CatFilter)}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_220px]">
        <div>
          {loading ? (
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Loading…</p>
          ) : !featured ? (
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">No events match.</p>
          ) : (
            <>
              <FeaturedCard event={featured} publisher={pubMap.get(featured.publisher_id)} going={going.get(featured.id) ?? 0} />
              <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {grid.map((e, i) => (
                  <EventCard key={e.id} event={e} publisher={pubMap.get(e.publisher_id)} going={going.get(e.id) ?? 0} index={i} />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Calendar strip */}
        <aside className="hidden lg:block">
          <div className="sticky top-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">// 7 DAYS</p>
            <div className="mt-3 grid grid-cols-7 gap-1 lg:grid-cols-1">
              {Array.from({ length: 7 }).map((_, i) => {
                const d = addDays(new Date(), i);
                const has = events.some((e) => isSameDay(new Date(e.starts_at), d));
                return (
                  <button
                    key={i}
                    onClick={() => setTime(i === 0 ? "today" : i === 1 ? "tomorrow" : "week")}
                    className="flex items-center justify-between border-b border-border py-2 text-left transition-colors hover:bg-muted/30"
                  >
                    <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                      {shortDay(d)} {dayNum(d)}
                    </span>
                    {has && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              + Add to Google Calendar
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function FilterRow({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 font-mono text-[11px] uppercase tracking-[0.18em]">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-sm px-2.5 py-1 transition-colors",
            value === o.value
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function FeaturedCard({ event, publisher, going }: { event: Event; publisher?: Publisher; going: number }) {
  const start = new Date(event.starts_at);
  return (
    <Link
      to="/leisure/$id"
      params={{ id: event.id }}
      className="group block overflow-hidden border border-border bg-card transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-foreground/20"
    >
      <div className="grid sm:grid-cols-2">
        <div className="relative aspect-square bg-muted">
          {event.cover_image_url && (
            <img src={event.cover_image_url} alt="" className="h-full w-full object-cover" />
          )}
        </div>
        <div className="relative flex flex-col gap-3 p-6">
          <div className="absolute right-6 top-6 text-right">
            <p className="font-mono text-3xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
              {shortDay(start)}
            </p>
            <p className="font-mono text-3xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
              {dayNum(start)} {monthShort(start)}
            </p>
            <p className="mt-1 font-mono text-xs text-muted-foreground tabular-nums">
              {timeRange(event.starts_at, event.ends_at)}
            </p>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-primary">// {event.category}</p>
          <h2 className="max-w-[60%] font-serif text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
            {event.title}
          </h2>
          {event.description && (
            <p className="line-clamp-3 text-sm text-muted-foreground">{event.description}</p>
          )}
          <div className="mt-auto flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              {publisher?.name}
              {publisher?.verified && <BadgeCheck className="h-3 w-3 text-primary" />}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {event.location}</span>
            <span className="ml-auto tabular-nums">{going} going</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function EventCard({ event, publisher, going, index }: { event: Event; publisher?: Publisher; going: number; index: number }) {
  const start = new Date(event.starts_at);
  return (
    <Link
      to="/leisure/$id"
      params={{ id: event.id }}
      className="group flex flex-col rounded-md border border-border bg-card p-5 opacity-0 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-foreground/20"
      style={{ animation: `fade-up 400ms ease-out ${index * 60}ms forwards` }}
    >
      <div className="flex gap-4">
        <div className="flex w-16 shrink-0 flex-col border-r border-border pr-4">
          <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{shortDay(start)}</span>
          <span className="font-mono text-3xl font-semibold leading-none tabular-nums text-foreground">{dayNum(start)}</span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{monthShort(start)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs text-muted-foreground tabular-nums">{timeRange(event.starts_at, event.ends_at)}</p>
          <h3 className="mt-1 font-serif text-xl font-semibold leading-tight tracking-tight text-foreground">{event.title}</h3>
          {event.description && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{event.description}</p>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        <span className="inline-flex items-center gap-1 truncate">
          {publisher?.name}
          {publisher?.verified && <BadgeCheck className="h-3 w-3 text-primary" />}
        </span>
        <span className="tabular-nums">{priceLabel(event.price_cents)}</span>
        <span className="inline-flex items-center gap-1 truncate">
          <MapPin className="h-3 w-3" /> {event.location.split(",")[0]}
        </span>
      </div>
      {event.category === "cinema" && (
        <div className="mt-3 flex gap-1">
          {Array.from({ length: 8 }).map((_, i) => (<span key={i} className="h-1.5 w-3 bg-foreground/80" />))}
        </div>
      )}
      {event.category === "party" && (
        <div className="mt-3 h-1 bg-gradient-to-r from-primary via-primary/60 to-transparent" />
      )}
    </Link>
  );
}
