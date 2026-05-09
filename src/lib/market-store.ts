import { supabase } from "@/integrations/supabase/client";

export type MarketCategory =
  | "books"
  | "bikes"
  | "furniture"
  | "electronics"
  | "clothing"
  | "tickets"
  | "other";

export type MarketCondition = "new" | "like-new" | "good" | "fair" | "for-parts";
export type MarketStatus = "available" | "reserved" | "sold" | "withdrawn";

export type MarketListing = {
  id: string;
  seller_id: string;
  title: string;
  description: string | null;
  category: MarketCategory;
  condition: MarketCondition;
  price_cents: number;
  currency: string;
  location: string | null;
  building_id: string | null;
  status: MarketStatus;
  is_negotiable: boolean;
  course_code: string | null;
  views: number;
  created_at: string;
  updated_at: string;
  sold_at: string | null;
};

export type MarketImage = {
  id: string;
  listing_id: string;
  url: string;
  position: number;
};

export type MarketMessage = {
  id: string;
  listing_id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
};

export type ListingWithImages = MarketListing & { images: MarketImage[] };

const LISTING_COLS = "*";

export async function listListings(opts?: {
  category?: MarketCategory | "all";
  status?: MarketStatus;
  limit?: number;
}): Promise<ListingWithImages[]> {
  let q = supabase
    .from("market_listings")
    .select(`${LISTING_COLS}, images:market_listing_images(*)`)
    .order("created_at", { ascending: false })
    .limit(opts?.limit ?? 200);
  if (opts?.category && opts.category !== "all") q = q.eq("category", opts.category);
  if (opts?.status) q = q.eq("status", opts.status);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []).map(normalize);
}

export async function getListing(id: string): Promise<ListingWithImages | null> {
  const { data, error } = await supabase
    .from("market_listings")
    .select(`${LISTING_COLS}, images:market_listing_images(*)`)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? normalize(data) : null;
}

export async function listBySeller(sellerId: string): Promise<ListingWithImages[]> {
  const { data, error } = await supabase
    .from("market_listings")
    .select(`${LISTING_COLS}, images:market_listing_images(*)`)
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(normalize);
}

function normalize(row: any): ListingWithImages {
  const images = ((row.images ?? []) as MarketImage[]).slice().sort((a, b) => a.position - b.position);
  return { ...(row as MarketListing), images };
}

export type ListingDraft = {
  title: string;
  description: string;
  category: MarketCategory;
  condition: MarketCondition;
  price_cents: number;
  location: string;
  building_id: string | null;
  is_negotiable: boolean;
  course_code: string | null;
};

export async function createListing(sellerId: string, draft: ListingDraft): Promise<string> {
  const { data, error } = await supabase
    .from("market_listings")
    .insert({ ...draft, seller_id: sellerId })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export async function updateListing(id: string, patch: Partial<ListingDraft & { status: MarketStatus }>) {
  const { error } = await supabase.from("market_listings").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteListing(id: string) {
  const { error } = await supabase.from("market_listings").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadListingImages(
  userId: string,
  listingId: string,
  files: File[],
): Promise<string[]> {
  const urls: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `${userId}/${listingId}/${Date.now()}-${i}.${ext}`;
    const { error } = await supabase.storage
      .from("market-images")
      .upload(path, f, { cacheControl: "3600", upsert: false });
    if (error) throw error;
    urls.push(supabase.storage.from("market-images").getPublicUrl(path).data.publicUrl);
  }
  return urls;
}

export async function attachImages(listingId: string, urls: string[], startPosition = 0) {
  if (!urls.length) return;
  const rows = urls.map((url, i) => ({ listing_id: listingId, url, position: startPosition + i }));
  const { error } = await supabase.from("market_listing_images").insert(rows);
  if (error) throw error;
}

export async function deleteListingImage(imageId: string) {
  const { error } = await supabase.from("market_listing_images").delete().eq("id", imageId);
  if (error) throw error;
}

// ─────── Saved ───────
export async function listSaved(userId: string): Promise<{ listing_id: string; created_at: string }[]> {
  const { data, error } = await supabase
    .from("market_saved")
    .select("listing_id, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as never;
}

export async function toggleSaved(userId: string, listingId: string, on: boolean) {
  if (on) {
    const { error } = await supabase
      .from("market_saved")
      .insert({ user_id: userId, listing_id: listingId });
    if (error && !`${error.message}`.includes("duplicate")) throw error;
  } else {
    const { error } = await supabase
      .from("market_saved")
      .delete()
      .eq("user_id", userId)
      .eq("listing_id", listingId);
    if (error) throw error;
  }
}

// ─────── Views ───────
export async function incrementViews(id: string, current: number) {
  await supabase.from("market_listings").update({ views: current + 1 }).eq("id", id);
}

// ─────── Messages ───────
export async function listMessagesForListing(listingId: string, userId: string): Promise<MarketMessage[]> {
  const { data, error } = await supabase
    .from("market_messages")
    .select("*")
    .eq("listing_id", listingId)
    .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as MarketMessage[];
}

export async function sendMessage(opts: {
  listingId: string;
  senderId: string;
  recipientId: string;
  body: string;
}) {
  const { error } = await supabase.from("market_messages").insert({
    listing_id: opts.listingId,
    sender_id: opts.senderId,
    recipient_id: opts.recipientId,
    body: opts.body,
  });
  if (error) throw error;
}

export async function markThreadRead(listingId: string, userId: string, counterpartyId: string) {
  const { error } = await supabase
    .from("market_messages")
    .update({ read_at: new Date().toISOString() })
    .eq("listing_id", listingId)
    .eq("recipient_id", userId)
    .eq("sender_id", counterpartyId)
    .is("read_at", null);
  if (error) throw error;
}

export async function listInbox(userId: string): Promise<MarketMessage[]> {
  const { data, error } = await supabase
    .from("market_messages")
    .select("*")
    .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  return (data ?? []) as MarketMessage[];
}

export async function countUnread(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from("market_messages")
    .select("id", { count: "exact", head: true })
    .eq("recipient_id", userId)
    .is("read_at", null);
  if (error) throw error;
  return count ?? 0;
}

export const CATEGORY_LABEL: Record<MarketCategory, string> = {
  books: "Books",
  bikes: "Bikes",
  furniture: "Furniture",
  electronics: "Electronics",
  clothing: "Clothing",
  tickets: "Tickets",
  other: "Other",
};

export const CONDITION_LABEL: Record<MarketCondition, string> = {
  new: "New",
  "like-new": "Like new",
  good: "Good",
  fair: "Fair",
  "for-parts": "For parts",
};

export function priceLabel(cents: number) {
  if (cents === 0) return "FREE";
  return `€${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}
