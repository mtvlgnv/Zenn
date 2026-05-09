import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORY_LABEL, CONDITION_LABEL, priceLabel, type ListingWithImages } from "@/lib/market-store";
import { formatDistanceToNowStrict } from "date-fns";

export function ListingCard({
  listing,
  saved = false,
  onToggleSave,
  index = 0,
  footer,
  sellerName,
  sellerAvatar,
}: {
  listing: ListingWithImages;
  saved?: boolean;
  onToggleSave?: (next: boolean) => void;
  index?: number;
  footer?: React.ReactNode;
  sellerName?: string | null;
  sellerAvatar?: string | null;
}) {
  const isSold = listing.status === "sold";
  const isReserved = listing.status === "reserved";
  const cover = listing.images[0]?.url;
  const count = listing.images.length;

  return (
    <div
      className={cn(
        "group relative flex flex-col border border-border bg-card opacity-0 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-foreground/20",
        isSold && "opacity-60",
      )}
      style={{ animation: `fade-up 400ms ease-out ${index * 40}ms forwards` }}
    >
      <Link to="/market/$id" params={{ id: listing.id }} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          {cover ? (
            <img
              src={cover}
              alt={listing.title}
              className="h-full w-full object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <span className="font-serif text-xl italic text-muted-foreground/60">no photo</span>
            </div>
          )}
          {/* paper grain overlay */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,transparent,rgba(0,0,0,0.04))] mix-blend-multiply" />
          {count > 1 && (
            <div className="absolute right-2 top-2 flex gap-1">
              {Array.from({ length: Math.min(count, 4) }).map((_, i) => (
                <span key={i} className="h-1.5 w-1.5 rounded-full bg-background/80" />
              ))}
            </div>
          )}
          {isReserved && (
            <span className="absolute left-2 top-2 rounded-sm bg-amber-500/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white">
              Reserved
            </span>
          )}
          {isSold && (
            <span className="absolute left-2 top-2 rounded-sm bg-foreground/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-background">
              Sold
            </span>
          )}
        </div>
      </Link>

      {onToggleSave && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleSave(!saved);
          }}
          aria-label={saved ? "Remove from saved" : "Save listing"}
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-background/85 backdrop-blur transition-colors hover:bg-background"
        >
          <Heart
            className={cn("h-4 w-4 transition-colors", saved ? "fill-primary text-primary" : "text-foreground")}
            strokeWidth={1.5}
          />
        </button>
      )}

      <Link to="/market/$id" params={{ id: listing.id }} className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {CATEGORY_LABEL[listing.category]}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {CONDITION_LABEL[listing.condition]}
          </p>
        </div>
        <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-tight tracking-tight text-foreground">
          {listing.title}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <p
            className={cn(
              "font-mono text-xl font-semibold tabular-nums",
              listing.price_cents === 0 ? "text-primary" : "text-foreground",
            )}
          >
            {priceLabel(listing.price_cents)}
          </p>
          <p className="truncate font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {(sellerName ?? "—").split(" ")[0]} · {formatDistanceToNowStrict(new Date(listing.created_at), { addSuffix: true })}
          </p>
        </div>
        {listing.location && (
          <p className="truncate font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {listing.location}
          </p>
        )}
      </Link>
      {footer && <div className="border-t border-border p-3">{footer}</div>}
      {/* hide unused avatar prop warning */}
      {sellerAvatar ? null : null}
    </div>
  );
}
