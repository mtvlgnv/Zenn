import { supabase } from "@/integrations/supabase/client";

const SEED_KEY = "zenn-market-seeded-v1";

const SAMPLES: {
  title: string;
  description: string;
  category: "books" | "bikes" | "furniture" | "electronics" | "clothing" | "tickets" | "other";
  condition: "new" | "like-new" | "good" | "fair" | "for-parts";
  price_cents: number;
  location: string;
  is_negotiable: boolean;
  daysAgo: number;
  imageSeeds: string[];
}[] = [
  { title: "Linear Algebra and Its Applications — Strang, 5th ed.", description: "Used for one semester of 2DBI00. A few highlights in pencil — easy to erase. Perfect for first-year IS&T or CS.", category: "books", condition: "good", price_cents: 2500, location: "Atlas building", is_negotiable: true, daysAgo: 1, imageSeeds: ["strang1", "strang2"] },
  { title: "Gazelle Heavy Duty city bike", description: "Barely used since I bought a scooter. Three gears, basket on the front, two solid locks included. Frame size 57. Strijp-S pickup.", category: "bikes", condition: "like-new", price_cents: 18000, location: "Strijp-S", is_negotiable: true, daysAgo: 0, imageSeeds: ["gazelle1", "gazelle2", "gazelle3"] },
  { title: "IKEA Kallax 4×4 — moving out of Xior", description: "White, no scratches. Need it gone before December 1. Will help carry to a van if needed.", category: "furniture", condition: "good", price_cents: 4000, location: "Xior Strijp-S", is_negotiable: false, daysAgo: 2, imageSeeds: ["kallax1"] },
  { title: "Wacom Intuos S — used 3 times for one ID course", description: "Bought for an Industrial Design class and never touched it again. Box, pen and replacement nibs included.", category: "electronics", condition: "like-new", price_cents: 6000, location: "Atlas building", is_negotiable: true, daysAgo: 3, imageSeeds: ["wacom1", "wacom2"] },
  { title: "GLOW Festival ticket — Friday night", description: "Can't go anymore. Original price €18.50.", category: "tickets", condition: "new", price_cents: 1500, location: "Eindhoven center", is_negotiable: false, daysAgo: 0, imageSeeds: ["glow1"] },
  { title: "HP Spectre x360 — works fine, small dent in screen corner", description: "i7, 16GB, 512GB SSD. Touchscreen and pen still work. Cosmetic damage in one corner — not visible when working. Battery still 4–5h.", category: "electronics", condition: "fair", price_cents: 42000, location: "Flux building", is_negotiable: true, daysAgo: 5, imageSeeds: ["spectre1", "spectre2"] },
  { title: "Free moving boxes — pickup tonight", description: "About 12 sturdy cardboard boxes. Pickup tonight Strijp-S only. First come.", category: "other", condition: "good", price_cents: 0, location: "Strijp-S", is_negotiable: false, daysAgo: 0, imageSeeds: ["boxes1"] },
  { title: "Concepts of Programming Languages — Sebesta", description: "Course book for 2IPC0. Clean, no markings.", category: "books", condition: "like-new", price_cents: 3500, location: "MetaForum", is_negotiable: true, daysAgo: 6, imageSeeds: ["sebesta1"] },
  { title: "Vintage Trek mountain bike", description: "1990s steel frame, recently serviced. New chain and tires last spring. Perfect for the canal paths.", category: "bikes", condition: "good", price_cents: 12000, location: "Tongelre", is_negotiable: true, daysAgo: 8, imageSeeds: ["trek1", "trek2"] },
  { title: "Standing desk — electric, 120×60", description: "Dual motor, three memory presets. Bought from BOL last year.", category: "furniture", condition: "like-new", price_cents: 22000, location: "Vertigo building", is_negotiable: true, daysAgo: 4, imageSeeds: ["desk1"] },
  { title: "Sony WH-1000XM4 — minor cable wear", description: "Active noise cancelling. Cable to charge included; no original case.", category: "electronics", condition: "good", price_cents: 14000, location: "Atlas building", is_negotiable: true, daysAgo: 2, imageSeeds: ["sony1", "sony2"] },
  { title: "TU/e hoodie — size M", description: "Worn twice. Black with white embroidery. Smells fine.", category: "clothing", condition: "like-new", price_cents: 1500, location: "Atlas building", is_negotiable: true, daysAgo: 9, imageSeeds: ["hoodie1"] },
  { title: "GEWIS gala ticket — Saturday", description: "Selling at face value. Black tie, dinner included.", category: "tickets", condition: "new", price_cents: 4500, location: "Eindhoven", is_negotiable: false, daysAgo: 1, imageSeeds: ["gala1"] },
  { title: "Half-eaten Christmas tree — early holiday cleanup", description: "Joke listing. Free if you can take it tonight. Has lights still tangled.", category: "other", condition: "fair", price_cents: 0, location: "Strijp-S", is_negotiable: false, daysAgo: 12, imageSeeds: ["tree1"] },
];

export async function seedMarketIfEmpty(currentUserId: string) {
  if (typeof window !== "undefined" && localStorage.getItem(SEED_KEY)) return;
  const { count } = await supabase.from("market_listings").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) {
    if (typeof window !== "undefined") localStorage.setItem(SEED_KEY, "1");
    return;
  }

  for (const s of SAMPLES) {
    const created_at = new Date(Date.now() - s.daysAgo * 864e5).toISOString();
    const { data, error } = await supabase
      .from("market_listings")
      .insert({
        seller_id: currentUserId,
        title: s.title,
        description: s.description,
        category: s.category,
        condition: s.condition,
        price_cents: s.price_cents,
        location: s.location,
        is_negotiable: s.is_negotiable,
        created_at,
        views: Math.floor(Math.random() * 80),
      })
      .select("id")
      .single();
    if (error || !data) continue;

    const images = s.imageSeeds.map((seed, i) => ({
      listing_id: data.id,
      url: `https://picsum.photos/seed/${seed}/600/750`,
      position: i,
    }));
    await supabase.from("market_listing_images").insert(images);
  }
  if (typeof window !== "undefined") localStorage.setItem(SEED_KEY, "1");
}
