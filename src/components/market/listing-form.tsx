import { useEffect, useState } from "react";
import { Upload, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ListingCard } from "@/components/market/listing-card";
import {
  CATEGORY_LABEL,
  CONDITION_LABEL,
  type ListingDraft,
  type ListingWithImages,
  type MarketCategory,
  type MarketCondition,
} from "@/lib/market-store";
import { supabase } from "@/integrations/supabase/client";

type Course = { code: string; title: string };

export type ListingFormValue = ListingDraft & {
  newFiles: File[];
  existingImages: { id: string; url: string }[];
};

export function ListingForm({
  initial,
  sellerName,
  onSubmit,
  submitLabel = "Post listing",
  busy,
}: {
  initial?: Partial<ListingFormValue>;
  sellerName?: string | null;
  onSubmit: (v: ListingFormValue) => void | Promise<void>;
  submitLabel?: string;
  busy?: boolean;
}) {
  const [v, setV] = useState<ListingFormValue>({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    category: (initial?.category as MarketCategory) ?? "books",
    condition: (initial?.condition as MarketCondition) ?? "good",
    price_cents: initial?.price_cents ?? 0,
    location: initial?.location ?? "",
    building_id: initial?.building_id ?? null,
    is_negotiable: initial?.is_negotiable ?? true,
    course_code: initial?.course_code ?? null,
    newFiles: [],
    existingImages: initial?.existingImages ?? [],
  });
  const [free, setFree] = useState((initial?.price_cents ?? 0) === 0);
  const [courses, setCourses] = useState<Course[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    supabase.from("courses").select("code, title").then(({ data }) => setCourses((data ?? []) as Course[]));
  }, []);

  const set = <K extends keyof ListingFormValue>(k: K, val: ListingFormValue[K]) =>
    setV((p) => ({ ...p, [k]: val }));

  const onFiles = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files).slice(0, 6 - v.newFiles.length - v.existingImages.length);
    set("newFiles", [...v.newFiles, ...arr]);
  };

  const removeNew = (i: number) =>
    set("newFiles", v.newFiles.filter((_, idx) => idx !== i));
  const removeExisting = (id: string) =>
    set("existingImages", v.existingImages.filter((x) => x.id !== id));

  const validate = () => {
    const e: Record<string, string> = {};
    if (v.title.trim().length < 5) e.title = "Title must be at least 5 characters";
    if (!v.category) e.category = "Required";
    if (!v.condition) e.condition = "Required";
    if (v.description.trim().length < 20) e.description = "Description must be at least 20 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    await onSubmit(v);
  };

  // preview listing
  const previewImages = [
    ...v.existingImages.map((x, i) => ({ id: x.id, listing_id: "preview", url: x.url, position: i })),
    ...v.newFiles.map((f, i) => ({
      id: `n${i}`,
      listing_id: "preview",
      url: URL.createObjectURL(f),
      position: v.existingImages.length + i,
    })),
  ];
  const preview: ListingWithImages = {
    id: "preview",
    seller_id: "preview",
    title: v.title || "Your listing title",
    description: v.description,
    category: v.category,
    condition: v.condition,
    price_cents: v.price_cents,
    currency: "EUR",
    location: v.location,
    building_id: v.building_id,
    status: "available",
    is_negotiable: v.is_negotiable,
    course_code: v.course_code,
    views: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    sold_at: null,
    images: previewImages,
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
      {/* form */}
      <div className="space-y-6">
        {/* photos */}
        <Section label="// PHOTOS" hint="Up to 6 images. Drag-and-drop or pick.">
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              onFiles(e.dataTransfer.files);
            }}
            className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-border bg-muted/30 px-4 py-8 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <Upload className="h-4 w-4" strokeWidth={1.5} />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
              Click or drop to add photos
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => onFiles(e.target.files)}
            />
          </label>
          {(v.existingImages.length > 0 || v.newFiles.length > 0) && (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {v.existingImages.map((x) => (
                <ImageThumb key={x.id} src={x.url} onRemove={() => removeExisting(x.id)} />
              ))}
              {v.newFiles.map((f, i) => (
                <ImageThumb key={i} src={URL.createObjectURL(f)} onRemove={() => removeNew(i)} />
              ))}
            </div>
          )}
        </Section>

        {/* title */}
        <Section label="// TITLE">
          <Input
            value={v.title}
            maxLength={80}
            onChange={(e) => set("title", e.target.value)}
            placeholder="What are you selling?"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <span className={errors.title ? "text-destructive" : ""}>{errors.title ?? ""}</span>
            <span className="tabular-nums">{v.title.length}/80</span>
          </div>
        </Section>

        <div className="grid gap-6 sm:grid-cols-2">
          <Section label="// CATEGORY">
            <Select value={v.category} onValueChange={(val) => set("category", val as MarketCategory)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {(Object.keys(CATEGORY_LABEL) as MarketCategory[]).map((k) => (
                  <SelectItem key={k} value={k}>{CATEGORY_LABEL[k]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Section>
          <Section label="// CONDITION">
            <Select value={v.condition} onValueChange={(val) => set("condition", val as MarketCondition)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {(Object.keys(CONDITION_LABEL) as MarketCondition[]).map((k) => (
                  <SelectItem key={k} value={k}>{CONDITION_LABEL[k]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Section>
        </div>

        <Section label="// PRICE">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-muted-foreground">€</span>
              <Input
                type="number"
                min={0}
                step={1}
                disabled={free}
                value={free ? 0 : (v.price_cents / 100).toString()}
                onChange={(e) => set("price_cents", Math.max(0, Math.round(Number(e.target.value) * 100)))}
                className="pl-7"
              />
            </div>
            <Label className="flex cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em]">
              <Switch
                checked={free}
                onCheckedChange={(c) => {
                  setFree(c);
                  if (c) set("price_cents", 0);
                }}
              />
              Free / giveaway
            </Label>
          </div>
          <Label className="mt-3 flex cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em]">
            <Switch checked={v.is_negotiable} onCheckedChange={(c) => set("is_negotiable", c)} />
            Open to offers
          </Label>
        </Section>

        <Section label="// DESCRIPTION" hint="Tip: include dimensions, age, reason for selling.">
          <Textarea
            value={v.description}
            onChange={(e) => set("description", e.target.value)}
            rows={6}
            maxLength={1000}
            placeholder="Tell people what makes this worth picking up."
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <span className={errors.description ? "text-destructive" : ""}>{errors.description ?? ""}</span>
            <span className="tabular-nums">{v.description.length}/1000</span>
          </div>
        </Section>

        <Section label="// LOCATION">
          <Input
            value={v.location}
            onChange={(e) => set("location", e.target.value)}
            placeholder="Atlas building, Strijp-S, Off-campus…"
          />
        </Section>

        {v.category === "books" && (
          <Section label="// COURSE (OPTIONAL)">
            <Select
              value={v.course_code ?? "_none"}
              onValueChange={(val) => set("course_code", val === "_none" ? null : val)}
            >
              <SelectTrigger><SelectValue placeholder="Pick a course" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="_none">—</SelectItem>
                {courses.map((c) => (
                  <SelectItem key={c.code} value={c.code}>{c.code} · {c.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Section>
        )}

        <div className="flex justify-end pt-2">
          <Button
            onClick={submit}
            disabled={busy}
            className="font-mono text-[11px] uppercase tracking-[0.18em]"
          >
            {busy ? "Saving…" : `${submitLabel} →`}
          </Button>
        </div>
      </div>

      {/* live preview */}
      <div>
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
          // LIVE PREVIEW
        </p>
        <div className="sticky top-20 max-w-sm">
          <ListingCard listing={preview} sellerName={sellerName} />
        </div>
      </div>
    </div>
  );
}

function Section({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
        {hint && <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/70">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function ImageThumb({ src, onRemove }: { src: string; onRemove: () => void }) {
  return (
    <div className="relative aspect-square overflow-hidden border border-border bg-muted">
      <img src={src} alt="" className="h-full w-full object-cover" />
      <button
        onClick={onRemove}
        className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-background/85 text-foreground hover:bg-background"
      >
        <X className="h-3 w-3" strokeWidth={1.5} />
      </button>
    </div>
  );
}
