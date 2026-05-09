import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { listListings, listSaved, toggleSaved, type ListingWithImages } from "@/lib/market-store";
import { ListingCard } from "@/components/market/listing-card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/market/saved")({
  component: SavedListings,
});

function SavedListings() {
  const { user } = useAuth();
  const [listings, setListings] = useState<ListingWithImages[]>([]);
  const [saved, setSavedSet] = useState<Set<string>>(new Set());
  const [sellers, setSellers] = useState<Record<string, { full_name: string | null; avatar_url: string | null }>>({});

  useEffect(() => {
    if (!user) return;
    (async () => {
      const s = await listSaved(user.id);
      const ids = s.map((x) => x.listing_id);
      setSavedSet(new Set(ids));
      if (!ids.length) return;
      const all = await listListings({ limit: 200 });
      const order = new Map(s.map((x, i) => [x.listing_id, i]));
      const filtered = all
        .filter((l) => order.has(l.id))
        .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
      setListings(filtered);
      const sellerIds = Array.from(new Set(filtered.map((l) => l.seller_id)));
      const { data } = await supabase.from("profiles").select("id, full_name, avatar_url").in("id", sellerIds);
      const map: Record<string, { full_name: string | null; avatar_url: string | null }> = {};
      (data ?? []).forEach((p: any) => (map[p.id] = { full_name: p.full_name, avatar_url: p.avatar_url }));
      setSellers(map);
    })();
  }, [user]);

  const onToggle = async (id: string, next: boolean) => {
    if (!user) return;
    setSavedSet((prev) => { const n = new Set(prev); next ? n.add(id) : n.delete(id); return n; });
    if (!next) setListings((prev) => prev.filter((l) => l.id !== id));
    try { await toggleSaved(user.id, id, next); } catch (e) { toast.error("Couldn't update", { description: (e as Error).message }); }
  };

  return (
    <div>
      <PageHeader eyebrow="// SAVED" title="Things you're watching." subtitle="Your shortlist of campus finds." />
      {listings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <p className="font-serif text-2xl italic text-foreground">Nothing saved yet.</p>
          <Link to="/market">
            <Button className="font-mono text-[11px] uppercase tracking-[0.18em]">
              Browse marketplace <ArrowRight className="ml-1.5 h-3 w-3" strokeWidth={1.5} />
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {listings.map((l, i) => (
            <ListingCard
              key={l.id}
              listing={l}
              index={i}
              saved={saved.has(l.id)}
              onToggleSave={(next) => onToggle(l.id, next)}
              sellerName={sellers[l.seller_id]?.full_name}
              sellerAvatar={sellers[l.seller_id]?.avatar_url}
            />
          ))}
        </div>
      )}
    </div>
  );
}
