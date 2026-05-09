import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { usePublishers } from "@/lib/publishers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/app-shell";
import { shortDay, dayNum, monthShort, timeRange } from "@/lib/dates";
import { toast } from "sonner";

export const Route = createFileRoute("/leisure/new")({
  component: NewEvent,
});

const CATS = ["association", "party", "cinema", "music", "sports", "talk", "other"] as const;

function NewEvent() {
  const { mine, loading } = usePublishers();
  const navigate = useNavigate();
  const [pubId, setPubId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<(typeof CATS)[number]>("association");
  const [starts, setStarts] = useState("");
  const [ends, setEnds] = useState("");
  const [location, setLocation] = useState("");
  const [priceEur, setPriceEur] = useState("0");
  const [capacity, setCapacity] = useState("");
  const [ticket, setTicket] = useState("");
  const [cover, setCover] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { if (!pubId && mine[0]) setPubId(mine[0].id); }, [mine, pubId]);

  const onUpload = async (file: File) => {
    const path = `${Date.now()}-${file.name.replace(/[^a-z0-9.-]/gi, "_")}`;
    const { error } = await supabase.storage.from("publisher-media").upload(path, file);
    if (error) return toast.error(error.message);
    const { data } = supabase.storage.from("publisher-media").getPublicUrl(path);
    setCover(data.publicUrl);
  };

  const publish = async () => {
    if (!pubId || !title || !starts || !location) return toast.error("Title, start time and location are required.");
    setSubmitting(true);
    const { data, error } = await supabase
      .from("leisure_events")
      .insert({
        publisher_id: pubId, title, description: description || null, category,
        starts_at: new Date(starts).toISOString(),
        ends_at: ends ? new Date(ends).toISOString() : null,
        location, price_cents: Math.round(parseFloat(priceEur || "0") * 100),
        capacity: capacity ? parseInt(capacity, 10) : null,
        ticket_url: ticket || null, cover_image_url: cover || null,
      })
      .select("id").single();
    setSubmitting(false);
    if (error) return toast.error(error.message);
    toast.success("Event published");
    navigate({ to: "/leisure/$id", params: { id: data!.id } });
  };

  if (loading) return <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Loading…</p>;
  if (mine.length === 0) {
    return (
      <div>
        <PageHeader title="Submit event" eyebrow="// LEISURE" subtitle="You don't own a publisher yet." />
      </div>
    );
  }

  const start = starts ? new Date(starts) : null;

  return (
    <div>
      <PageHeader title="New event" eyebrow="// LEISURE · DRAFT" />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          {mine.length > 1 && (
            <div>
              <label className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Publish as</label>
              <Select value={pubId} onValueChange={setPubId}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>{mine.map((p) => (<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>))}</SelectContent>
              </Select>
            </div>
          )}
          <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Category">
            <Select value={category} onValueChange={(v) => setCategory(v as typeof category)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CATS.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}</SelectContent>
            </Select>
          </Field>
          <Field label="Description"><Textarea rows={5} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Starts"><Input type="datetime-local" value={starts} onChange={(e) => setStarts(e.target.value)} /></Field>
            <Field label="Ends"><Input type="datetime-local" value={ends} onChange={(e) => setEnds(e.target.value)} /></Field>
          </div>
          <Field label="Location"><Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Luna, Cube room" /></Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Price (€)"><Input type="number" value={priceEur} onChange={(e) => setPriceEur(e.target.value)} /></Field>
            <Field label="Capacity"><Input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} /></Field>
            <Field label="Ticket URL"><Input value={ticket} onChange={(e) => setTicket(e.target.value)} /></Field>
          </div>
          <Field label="Cover image">
            <Input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
          </Field>
          <div className="flex justify-end pt-2">
            <Button onClick={publish} disabled={submitting}>Publish event</Button>
          </div>
        </div>

        <div className="border-l border-border pl-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">// PREVIEW</p>
          <div className="mt-4 rounded-md border border-border bg-card p-5">
            <div className="flex gap-4">
              <div className="flex w-16 shrink-0 flex-col border-r border-border pr-4">
                {start ? (
                  <>
                    <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{shortDay(start)}</span>
                    <span className="font-mono text-3xl font-semibold leading-none tabular-nums text-foreground">{dayNum(start)}</span>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{monthShort(start)}</span>
                  </>
                ) : (
                  <span className="font-mono text-xs text-muted-foreground">—</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                {start && <p className="font-mono text-xs text-muted-foreground tabular-nums">{timeRange(start, ends ? new Date(ends) : null)}</p>}
                <h3 className="mt-1 font-serif text-xl font-semibold leading-tight tracking-tight text-foreground">{title || "Untitled event"}</h3>
                {description && <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{description}</p>}
              </div>
            </div>
            {cover && <img src={cover} alt="" className="mt-3 aspect-video w-full object-cover" />}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{label}</label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
