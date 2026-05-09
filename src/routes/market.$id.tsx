import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Heart, MapPin, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import {
  CATEGORY_LABEL,
  CONDITION_LABEL,
  getListing,
  incrementViews,
  listSaved,
  priceLabel,
  toggleSaved,
  updateListing,
  type ListingWithImages,
  type MarketStatus,
} from "@/lib/market-store";
import { MessageThread } from "@/components/market/message-thread";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/market/$id")({
  component: ListingDetail,
});

function ListingDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState<ListingWithImages | null>(null);
  const [seller, setSeller] = useState<{ full_name: string | null; avatar_url: string | null; role: string; programme: string | null } | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [saved, setSaved] = useState(false);
  const [openMsg, setOpenMsg] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const l = await getListing(id);
      setListing(l);
      if (l) {
        await incrementViews(l.id, l.views);
        const { data } = await supabase
          .from("profiles")
          .select("full_name, avatar_url, role, programme")
          .eq("id", l.seller_id)
          .maybeSingle();
        setSeller(data as never);
      }
      if (user) {
        const s = await listSaved(user.id);
        setSaved(s.some((x) => x.listing_id === id));
      }
      setLoading(false);
    })();
  }, [id, user]);

  if (loading) return <p className="font-mono text-xs uppercase text-muted-foreground">Loading…</p>;
  if (!listing) return <p className="font-mono text-xs uppercase text-muted-foreground">Listing not found.</p>;

  const isOwner = user?.id === listing.seller_id;
  const cover = listing.images[activeImg]?.url;

  const onSave = async () => {
    if (!user) return;
    const next = !saved;
    setSaved(next);
    try {
      await toggleSaved(user.id, listing.id, next);
      toast.success(next ? "Saved" : "Removed from saved");
    } catch (e) {
      toast.error("Couldn't update", { description: (e as Error).message });
    }
  };

  const onShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard");
  };

  const onStatusChange = async (status: MarketStatus) => {
    try {
      await updateListing(listing.id, { status });
      setListing({ ...listing, status });
      toast.success(`Marked ${status}`);
    } catch (e) {
      toast.error("Couldn't update", { description: (e as Error).message });
    }
  };

  return (
    <div>
      <Link to="/market" className="mb-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3 w-3" strokeWidth={1.5} /> Back to marketplace
      </Link>

      <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
        {/* Gallery */}
        <div>
          <div className="aspect-[4/5] overflow-hidden border border-border bg-muted">
            {cover ? (
              <img key={activeImg} src={cover} alt={listing.title} className="h-full w-full object-cover transition-opacity duration-200" />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-serif italic text-muted-foreground/60">no photo</div>
            )}
          </div>
          {listing.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {listing.images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImg(i)}
                  className={cn(
                    "h-16 w-16 shrink-0 overflow-hidden border bg-muted transition-colors",
                    i === activeImg ? "border-foreground" : "border-border hover:border-foreground/40",
                  )}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {listing.description && (
            <div className="mt-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">// DESCRIPTION</p>
              <p className="mt-3 whitespace-pre-wrap font-sans text-base leading-relaxed text-foreground">
                {listing.description}
              </p>
            </div>
          )}

          {listing.course_code && (
            <div className="mt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">// RELEVANT FOR</p>
              <Link
                to="/courses/$courseCode"
                params={{ courseCode: listing.course_code }}
                className="mt-2 inline-block rounded-sm border border-border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.18em] hover:border-foreground/30"
              >
                {listing.course_code}
              </Link>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            // LISTING #{listing.id.slice(0, 6)}
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
            {CATEGORY_LABEL[listing.category]}
          </p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {listing.title}
          </h1>
          <div>
            <p className={cn("font-serif text-5xl tabular-nums", listing.price_cents === 0 ? "text-primary" : "text-foreground")}>
              {priceLabel(listing.price_cents)}
            </p>
            {listing.is_negotiable && listing.price_cents > 0 && (
              <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">// or best offer</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-widest">
            <span className="rounded-sm border border-border px-2 py-1 text-muted-foreground">{CONDITION_LABEL[listing.condition]}</span>
            <span className={cn("rounded-sm border px-2 py-1", listing.status === "available" ? "border-border text-muted-foreground" : "border-foreground text-foreground")}>
              {listing.status}
            </span>
          </div>

          {listing.location && (
            <p className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" strokeWidth={1.5} /> {listing.location}
            </p>
          )}

          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground tabular-nums">
            <p>Posted {format(new Date(listing.created_at), "d MMM yyyy")}</p>
            <p>{listing.views} views</p>
          </div>

          {/* Seller */}
          <div className="rounded-sm border border-border p-4">
            <div className="flex items-center gap-3">
              <UserAvatar name={seller?.full_name} src={seller?.avatar_url} className="h-10 w-10" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-base font-semibold text-foreground">{seller?.full_name ?? "—"}</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {seller?.programme ?? seller?.role ?? ""}
                </p>
              </div>
              <Link
                to={seller?.role === "teacher" ? "/teacher/profile" : "/student/profile"}
                className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
              >
                View →
              </Link>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            {isOwner ? (
              <>
                <Button
                  onClick={() => navigate({ to: "/market/edit/$id", params: { id: listing.id } })}
                  className="w-full font-mono text-[11px] uppercase tracking-[0.18em]"
                >
                  Edit listing →
                </Button>
                <Select value={listing.status} onValueChange={(v) => onStatusChange(v as MarketStatus)}>
                  <SelectTrigger className="font-mono text-[11px] uppercase tracking-[0.18em]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(["available", "reserved", "sold", "withdrawn"] as MarketStatus[]).map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </>
            ) : (
              <Button
                onClick={() => setOpenMsg(true)}
                className="w-full font-mono text-[11px] uppercase tracking-[0.18em]"
              >
                Message seller →
              </Button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={onSave} className="font-mono text-[11px] uppercase tracking-[0.18em]">
                <Heart className={cn("mr-1.5 h-3 w-3", saved && "fill-primary text-primary")} strokeWidth={1.5} />
                {saved ? "Saved" : "Save"}
              </Button>
              <Button variant="outline" onClick={onShare} className="font-mono text-[11px] uppercase tracking-[0.18em]">
                <Share2 className="mr-1.5 h-3 w-3" strokeWidth={1.5} /> Share
              </Button>
            </div>
          </div>

          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            // Payments and pickup arranged off-platform.
          </p>
        </div>
      </div>

      <Sheet open={openMsg} onOpenChange={setOpenMsg}>
        <SheetContent className="flex w-full flex-col sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="font-serif text-xl">Message seller</SheetTitle>
          </SheetHeader>
          <div className="mt-4 flex-1 overflow-hidden">
            {user && (
              <MessageThread
                listing={listing}
                counterpartyId={listing.seller_id}
                counterpartyName={seller?.full_name ?? null}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
