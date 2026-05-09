import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { useAuth } from "@/lib/auth-context";
import { ListingForm } from "@/components/market/listing-form";
import { attachImages, createListing, uploadListingImages } from "@/lib/market-store";
import { toast } from "sonner";

export const Route = createFileRoute("/market/new")({
  component: NewListing,
});

function NewListing() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  return (
    <div>
      <PageHeader eyebrow="// NEW LISTING" title="Post a thing." subtitle="Photos help. So does an honest description." />
      <ListingForm
        sellerName={profile?.full_name}
        busy={busy}
        onSubmit={async (v) => {
          setBusy(true);
          try {
            const id = await createListing(user.id, {
              title: v.title.trim(),
              description: v.description.trim(),
              category: v.category,
              condition: v.condition,
              price_cents: v.price_cents,
              location: v.location.trim(),
              building_id: v.building_id,
              is_negotiable: v.is_negotiable,
              course_code: v.course_code,
            });
            if (v.newFiles.length) {
              const urls = await uploadListingImages(user.id, id, v.newFiles);
              await attachImages(id, urls);
            }
            toast.success("Listing posted");
            navigate({ to: "/market/$id", params: { id } });
          } catch (e) {
            toast.error("Couldn't post listing", { description: (e as Error).message });
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}
