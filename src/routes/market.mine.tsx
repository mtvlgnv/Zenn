import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { listBySeller, updateListing, type ListingWithImages, type MarketStatus } from "@/lib/market-store";
import { ListingCard } from "@/components/market/listing-card";
import { toast } from "sonner";

export const Route = createFileRoute("/market/mine")({
  component: MyListings,
});

const TABS: MarketStatus[] = ["available", "reserved", "sold", "withdrawn"];

function MyListings() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<ListingWithImages[]>([]);
  const [tab, setTab] = useState<MarketStatus>("available");

  useEffect(() => {
    if (!user) return;
    listBySeller(user.id).then(setListings);
  }, [user]);

  const counts = useMemo(() => {
    const c: Record<MarketStatus, number> = { available: 0, reserved: 0, sold: 0, withdrawn: 0 };
    listings.forEach((l) => (c[l.status] = (c[l.status] ?? 0) + 1));
    return c;
  }, [listings]);

  const filtered = listings.filter((l) => l.status === tab);

  const onStatus = async (id: string, status: MarketStatus) => {
    try {
      await updateListing(id, { status });
      setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      toast.success(`Marked ${status}`);
    } catch (e) {
      toast.error("Couldn't update", { description: (e as Error).message });
    }
  };

  return (
    <div>
      <PageHeader eyebrow="// MY LISTINGS" title="Your stall." subtitle="Track your active and sold listings." />
      <Tabs value={tab} onValueChange={(v) => setTab(v as MarketStatus)}>
        <TabsList className="mb-6">
          {TABS.map((t) => (
            <TabsTrigger key={t} value={t} className="font-mono text-[11px] uppercase tracking-[0.18em]">
              {t} ({counts[t] ?? 0})
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((t) => (
          <TabsContent key={t} value={t}>
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <p className="font-serif text-2xl italic text-foreground">Nothing here.</p>
                {t === "available" && (
                  <Link to="/market/new">
                    <Button className="font-mono text-[11px] uppercase tracking-[0.18em]">
                      Post your first listing <ArrowRight className="ml-1.5 h-3 w-3" strokeWidth={1.5} />
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((l, i) => (
                  <ListingCard
                    key={l.id}
                    listing={l}
                    index={i}
                    sellerName={profile?.full_name}
                    footer={
                      <div className="flex items-center gap-2">
                        <Select value={l.status} onValueChange={(v) => onStatus(l.id, v as MarketStatus)}>
                          <SelectTrigger className="h-7 flex-1 font-mono text-[10px] uppercase tracking-[0.16em]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TABS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate({ to: "/market/edit/$id", params: { id: l.id } })}
                          className="h-7 font-mono text-[10px] uppercase tracking-[0.16em]"
                        >
                          Edit
                        </Button>
                      </div>
                    }
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
