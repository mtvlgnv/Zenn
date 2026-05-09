import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import {
  listMessagesForListing,
  markThreadRead,
  sendMessage,
  type MarketMessage,
  type ListingWithImages,
  priceLabel,
} from "@/lib/market-store";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";

export function MessageThread({
  listing,
  counterpartyId,
  counterpartyName,
}: {
  listing: ListingWithImages;
  counterpartyId: string;
  counterpartyName: string | null;
}) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<MarketMessage[]>([]);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    (async () => {
      const m = await listMessagesForListing(listing.id, user.id);
      if (!mounted) return;
      // filter to this counterparty
      const filtered = m.filter(
        (x) =>
          (x.sender_id === user.id && x.recipient_id === counterpartyId) ||
          (x.sender_id === counterpartyId && x.recipient_id === user.id),
      );
      setMessages(filtered);
      await markThreadRead(listing.id, user.id, counterpartyId).catch(() => {});
    })();

    const channel = supabase
      .channel(`market-thread-${listing.id}-${user.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "market_messages", filter: `listing_id=eq.${listing.id}` },
        (payload) => {
          const row = payload.new as MarketMessage;
          if (
            (row.sender_id === user.id && row.recipient_id === counterpartyId) ||
            (row.sender_id === counterpartyId && row.recipient_id === user.id)
          ) {
            setMessages((prev) => (prev.some((p) => p.id === row.id) ? prev : [...prev, row]));
          }
        },
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [listing.id, counterpartyId, user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const send = async () => {
    if (!user || !body.trim() || sending) return;
    setSending(true);
    const text = body.trim();
    setBody("");
    try {
      await sendMessage({
        listingId: listing.id,
        senderId: user.id,
        recipientId: counterpartyId,
        body: text,
      });
    } catch (e) {
      toast.error("Couldn't send message", { description: (e as Error).message });
      setBody(text);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Listing chip */}
      <div className="flex items-center gap-3 border-b border-border pb-4">
        <div className="h-12 w-12 shrink-0 overflow-hidden border border-border bg-muted">
          {listing.images[0]?.url && (
            <img src={listing.images[0].url} alt="" className="h-full w-full object-cover" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-sm font-semibold text-foreground">{listing.title}</p>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {priceLabel(listing.price_cents)} · with {counterpartyName ?? "seller"}
          </p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto py-4">
        {messages.length === 0 && (
          <p className="py-8 text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            // start the conversation below
          </p>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === user?.id;
          return (
            <div key={m.id} className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
              <div
                className={cn(
                  "max-w-[80%] whitespace-pre-wrap rounded-sm px-3 py-2 text-sm",
                  mine ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                )}
              >
                {m.body}
              </div>
              <span className="mt-1 font-mono text-[9px] uppercase tracking-widest text-muted-foreground tabular-nums">
                {format(new Date(m.created_at), "d MMM · HH:mm")}
              </span>
            </div>
          );
        })}
      </div>

      <div className="border-t border-border pt-3">
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
          placeholder="Message…"
          rows={3}
          className="resize-none border-border"
        />
        <div className="mt-2 flex justify-end">
          <Button onClick={send} disabled={!body.trim() || sending} size="sm" className="font-mono text-[11px] uppercase tracking-[0.18em]">
            Send <Send className="ml-1.5 h-3 w-3" strokeWidth={1.5} />
          </Button>
        </div>
      </div>
    </div>
  );
}
