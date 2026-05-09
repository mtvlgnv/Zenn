import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { listListings, listSaved, toggleSaved, type ListingWithImages, type MarketCategory } from "@/lib/market-store";
import { seedMarketIfEmpty } from "@/lib/market-seed";
import { ListingCard } from "@/components/market/listing-card";
import { FilterBar, type PriceBucket, type SortKey } from "@/components/market/filter-bar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/market/")({
  component: MarketBrowse,
});

type SellerInfo = { full_name: string | null; avatar_url: string | null };

function MarketBrowse() {
  const { user } = useAuth();
  const [listings, setListings] = useState<ListingWithImages[]>([]);
  const [sellers, setSellers] = useState<Record<string, SellerInfo>>({});
  const [saved, setSavedSet] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState<MarketCategory | "all">("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [price, setPrice] = useState<PriceBucket>("any");
  const [condition, setCondition] = useState<"any" | "new" | "like-new" | "good" | "fair" | "for-parts">("any");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) return;
    (async () => {
      await seedMarketIfEmpty(user.id);
      const all = await listListings({ limit: 200 });
      setListings(all);
      const sellerIds = Array.from(new Set(all.map((l) => l.seller_id)));
      if (sellerIds.length) {
        const { data } = await supabase
          .from("profiles")
          .select("id, full_name, avatar_url")
          .in("id", sellerIds);
        const map: Record<string, SellerInfo> = {};
        (data ?? []).forEach((p: any) => (map[p.id] = { full_name: p.full_name, avatar_url: p.avatar_url }));
        setSellers(map);
      }
      const s = await listSaved(user.id);
      setSavedSet(new Set(s.map((x) => x.listing_id)));
      setLoading(false);
    })();
  }, [user]);

  const filtered = useMemo(() => {
    let xs = listings.filter((l) => l.status !== "withdrawn");
    if (category !== "all") xs = xs.filter((l) => l.category === category);
    if (condition !== "any") xs = xs.filter((l) => l.condition === condition);
    if (price !== "any") {
      xs = xs.filter((l) => {
        const c = l.price_cents;
        switch (price) {
          case "free": return c === 0;
          case "u20": return c > 0 && c < 2000;
          case "20-50": return c >= 2000 && c < 5000;
          case "50-200": return c >= 5000 && c < 20000;
          case "200+": return c >= 20000;
        }
      });
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      xs = xs.filter((l) => l.title.toLowerCase().includes(q) || (l.description ?? "").toLowerCase().includes(q));
    }
    switch (sort) {
      case "price-asc": xs = [...xs].sort((a, b) => a.price_cents - b.price_cents); break;
      case "price-desc": xs = [...xs].sort((a, b) => b.price_cents - a.price_cents); break;
      case "most-viewed": xs = [...xs].sort((a, b) => b.views - a.views); break;
      default: xs = [...xs].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
    }
    return xs;
  }, [listings, category, condition, price, sort, search]);

  const onToggleSave = async (id: string, next: boolean) => {
    if (!user) return;
    setSavedSet((prev) => {
      const n = new Set(prev);
      next ? n.add(id) : n.delete(id);
      return n;
    });
    try {
      await toggleSaved(user.id, id, next);
      toast.success(next ? "Saved" : "Removed from saved");
    } catch (e) {
      toast.error("Couldn't update", { description: (e as Error).message });
    }
  };

  const myCount = user ? listings.filter((l) => l.seller_id === user.id).length : 0;
  const popular = useMemo(
    () => [...listings].filter((l) => l.status === "available").sort((a, b) => b.views - a.views).slice(0, 5),
    [listings],
  );

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <PageHeader
          eyebrow="// CAMPUS MARKETPLACE"
          title="What's for sale."
          subtitle="Books, bikes, furniture, the occasional half-eaten Christmas tree. Sold by classmates, picked up on campus."
        />
      </div>
      <div className="-mt-12 mb-6 flex justify-end">
        <Link to="/market/new">
          <Button className="font-mono text-[11px] uppercase tracking-[0.18em]">
            Post listing <ArrowRight className="ml-1.5 h-3 w-3" strokeWidth={1.5} />
          </Button>
        </Link>
      </div>

      <FilterBar
        category={category} sort={sort} price={price} condition={condition} search={search}
        onCategory={setCategory} onSort={setSort} onPrice={setPrice} onCondition={setCondition} onSearch={setSearch}
      />

      <div className="mt-8 grid gap-8 xl:grid-cols-[220px_1fr]">
        {/* left rail */}
        <aside className="hidden xl:block">
          <div className="sticky top-32 space-y-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">// MY LISTINGS</p>
              <Link to="/market/mine" className="mt-1 block font-serif text-2xl text-foreground hover:underline tabular-nums">{myCount}</Link>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">// SAVED</p>
              <Link to="/market/saved" className="mt-1 block font-serif text-2xl text-foreground hover:underline tabular-nums">{saved.size}</Link>
            </div>
            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">// POPULAR THIS WEEK</p>
              <div className="space-y-2">
                {popular.map((l) => (
                  <Link
                    key={l.id}
                    to="/market/$id"
                    params={{ id: l.id }}
                    className="flex items-center gap-2 border-b border-border pb-2 hover:bg-muted/30"
                  >
                    <div className="h-10 w-10 shrink-0 overflow-hidden bg-muted">
                      {l.images[0]?.url && <img src={l.images[0].url} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-xs text-foreground">{l.title}</p>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground tabular-nums">
                        {l.price_cents === 0 ? "FREE" : `€${(l.price_cents / 100).toFixed(0)}`}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <div>
          {loading ? (
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Loading…</p>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-20 text-center">
              <p className="font-serif text-2xl italic text-foreground">Nothing here yet.</p>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                // try a wider filter or post the first listing
              </p>
              <Link to="/market/new">
                <Button className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em]">
                  Post listing <ArrowRight className="ml-1.5 h-3 w-3" strokeWidth={1.5} />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
              {filtered.map((l, i) => (
                <ListingCard
                  key={l.id}
                  listing={l}
                  index={i}
                  saved={saved.has(l.id)}
                  onToggleSave={(next) => onToggleSave(l.id, next)}
                  sellerName={sellers[l.seller_id]?.full_name}
                  sellerAvatar={sellers[l.seller_id]?.avatar_url}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
