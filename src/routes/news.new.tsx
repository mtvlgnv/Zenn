import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { usePublishers } from "@/lib/publishers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/app-shell";
import { toast } from "sonner";

export const Route = createFileRoute("/news/new")({
  component: NewArticle,
});

const CATS = ["news", "opinion", "culture", "sports", "science"] as const;

function NewArticle() {
  const { mine, loading } = usePublishers();
  const newspapers = mine.filter((p) => p.type === "newspaper");
  const navigate = useNavigate();

  const [pubId, setPubId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [dek, setDek] = useState("");
  const [category, setCategory] = useState<(typeof CATS)[number]>("news");
  const [hero, setHero] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!pubId && newspapers[0]) setPubId(newspapers[0].id);
  }, [newspapers, pubId]);

  const minutes = useMemo(() => Math.max(1, Math.round(body.trim().split(/\s+/).filter(Boolean).length / 200)), [body]);

  const onUpload = async (file: File) => {
    const path = `${Date.now()}-${file.name.replace(/[^a-z0-9.-]/gi, "_")}`;
    const { error } = await supabase.storage.from("publisher-media").upload(path, file);
    if (error) return toast.error(error.message);
    const { data } = supabase.storage.from("publisher-media").getPublicUrl(path);
    setHero(data.publicUrl);
  };

  const publish = async () => {
    if (!pubId || !title.trim() || !body.trim()) return toast.error("Title and body are required.");
    setSubmitting(true);
    const { data, error } = await supabase
      .from("news_articles")
      .insert({ publisher_id: pubId, title, dek: dek || null, body, category, hero_image_url: hero || null, reading_minutes: minutes })
      .select("id")
      .single();
    setSubmitting(false);
    if (error) return toast.error(error.message);
    toast.success("Article published");
    navigate({ to: "/news/$id", params: { id: data!.id } });
  };

  if (loading) return <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Loading…</p>;
  if (newspapers.length === 0)
    return (
      <div>
        <PageHeader title="Publish article" eyebrow="// CAMPUS PRESS" subtitle="You don't own a newspaper publisher yet." />
      </div>
    );

  return (
    <div>
      <PageHeader title="New article" eyebrow="// CAMPUS PRESS · DRAFT" />
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Editor */}
        <div className="space-y-4">
          {newspapers.length > 1 && (
            <div>
              <label className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Publish as</label>
              <Select value={pubId} onValueChange={setPubId}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {newspapers.map((p) => (<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div>
            <label className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Title</label>
            <Input className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Headline" />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Dek</label>
            <Input className="mt-1.5" value={dek} onChange={(e) => setDek(e.target.value)} placeholder="Standfirst, one sentence" />
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Category</label>
            <Select value={category} onValueChange={(v) => setCategory(v as typeof category)}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>{CATS.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}</SelectContent>
            </Select>
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Hero image</label>
            <Input className="mt-1.5" type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
            {hero && <img src={hero} alt="" className="mt-2 aspect-[16/9] w-full object-cover" />}
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Body (markdown)</label>
            <Textarea className="mt-1.5 font-serif" rows={16} value={body} onChange={(e) => setBody(e.target.value)} />
            <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground tabular-nums">
              ~{minutes} min read
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" disabled>Save draft</Button>
            <Button onClick={publish} disabled={submitting}>Publish</Button>
          </div>
        </div>

        {/* Preview */}
        <div className="border-l border-border pl-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">// PREVIEW</p>
          <div className="mt-4">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary">// {category}</p>
            <h2 className="mt-2 font-serif text-4xl font-semibold leading-[1.05] tracking-tight">{title || "Untitled"}</h2>
            {dek && <p className="mt-3 font-serif text-lg italic text-muted-foreground">{dek}</p>}
            {hero && <img src={hero} alt="" className="mt-6 aspect-[16/9] w-full object-cover" />}
            {body && (
              <div className="mt-6 font-serif text-lg leading-relaxed [&_p]:mt-4 [&_strong]:font-semibold">
                <ReactMarkdown>{body}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
