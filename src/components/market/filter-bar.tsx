import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import type { MarketCategory, MarketCondition } from "@/lib/market-store";

export type SortKey = "newest" | "price-asc" | "price-desc" | "most-viewed";
export type PriceBucket = "any" | "free" | "u20" | "20-50" | "50-200" | "200+";

const CATS: (MarketCategory | "all")[] = ["all", "books", "bikes", "furniture", "electronics", "clothing", "tickets", "other"];
const SORTS: { v: SortKey; l: string }[] = [
  { v: "newest", l: "Newest" },
  { v: "price-asc", l: "Price ↑" },
  { v: "price-desc", l: "Price ↓" },
  { v: "most-viewed", l: "Most viewed" },
];
const PRICES: { v: PriceBucket; l: string }[] = [
  { v: "any", l: "Any price" },
  { v: "free", l: "Free" },
  { v: "u20", l: "Under €20" },
  { v: "20-50", l: "€20–50" },
  { v: "50-200", l: "€50–200" },
  { v: "200+", l: "€200+" },
];
const CONDS: { v: MarketCondition | "any"; l: string }[] = [
  { v: "any", l: "Any condition" },
  { v: "new", l: "New" },
  { v: "like-new", l: "Like new" },
  { v: "good", l: "Good" },
  { v: "fair", l: "Fair" },
];

export function FilterBar({
  category, sort, price, condition, search,
  onCategory, onSort, onPrice, onCondition, onSearch,
}: {
  category: MarketCategory | "all";
  sort: SortKey;
  price: PriceBucket;
  condition: MarketCondition | "any";
  search: string;
  onCategory: (v: MarketCategory | "all") => void;
  onSort: (v: SortKey) => void;
  onPrice: (v: PriceBucket) => void;
  onCondition: (v: MarketCondition | "any") => void;
  onSearch: (v: string) => void;
}) {
  return (
    <div className="sticky top-12 z-10 -mx-6 border-b border-border bg-background/85 px-6 py-3 backdrop-blur sm:-mx-10 sm:px-10">
      <div className="flex flex-wrap gap-1 font-mono text-[11px] uppercase tracking-[0.18em]">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => onCategory(c)}
            className={cn(
              "rounded-sm px-2.5 py-1 transition-colors",
              category === c ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em]">
        <Pill value={sort} onChange={(v) => onSort(v as SortKey)} options={SORTS} />
        <Pill value={price} onChange={(v) => onPrice(v as PriceBucket)} options={PRICES} />
        <Pill value={condition} onChange={(v) => onCondition(v as MarketCondition | "any")} options={CONDS} />
        <div className="ml-auto w-full sm:w-72">
          <Input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="FIND A TEXTBOOK, A BIKE…"
            className="h-8 rounded-sm border-border bg-background font-mono text-[11px] uppercase tracking-[0.16em] placeholder:text-muted-foreground/60"
          />
        </div>
      </div>
    </div>
  );
}

function Pill<T extends string>({
  value, onChange, options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { v: T; l: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="rounded-sm border border-border bg-background px-2 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-foreground focus:outline-none focus:ring-1 focus:ring-foreground/20"
    >
      {options.map((o) => (
        <option key={o.v} value={o.v}>{o.l}</option>
      ))}
    </select>
  );
}
