import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth-context";
import { ListingForm } from "@/components/market/listing-form";
import {
  attachImages,
  deleteListingImage,
  getListing,
  updateListing,
  uploadListingImages,
  type ListingWithImages,
} from "@/lib/market-store";
import { toast } from "sonner";

export const Route = createFileRoute("/market/edit/$id")({
  component: EditListing,
});

function EditListing() {
  const { id } = Route.useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState<ListingWithImages | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const l = await getListing(id);
      if (!l) return;
      if (user && l.seller_id !== user.id) {
        navigate({ to: "/market/$id", params: { id } });
        return;
      }
      setListing(l);
    })();
  }, [id, user, navigate]);

  if (!listing || !user) return <p className="font-mono text-xs uppercase text-muted-foreground">Loading…</p>;

  return (
    <div>
      <PageHeader eyebrow="// EDIT LISTING" title="Refine the details." />
      <ListingForm
        sellerName={profile?.full_name}
        busy={busy}
        submitLabel="Save changes"
        initial={{
          title: listing.title,
          description: listing.description ?? "",
          category: listing.category,
          condition: listing.condition,
          price_cents: listing.price_cents,
          location: listing.location ?? "",
          building_id: listing.building_id,
          is_negotiable: listing.is_negotiable,
          course_code: listing.course_code,
          existingImages: listing.images.map((i) => ({ id: i.id, url: i.url })),
        }}
        onSubmit={async (v) => {
          setBusy(true);
          try {
            await updateListing(listing.id, {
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
            // remove deleted existing images
            const keepIds = new Set(v.existingImages.map((x) => x.id));
            for (const img of listing.images) {
              if (!keepIds.has(img.id)) await deleteListingImage(img.id);
            }
            if (v.newFiles.length) {
              const urls = await uploadListingImages(user.id, listing.id, v.newFiles);
              await attachImages(listing.id, urls, listing.images.length);
            }
            toast.success("Listing updated");
            navigate({ to: "/market/$id", params: { id: listing.id } });
          } catch (e) {
            toast.error("Couldn't save", { description: (e as Error).message });
          } finally {
            setBusy(false);
          }
        }}
      />

      <div className="mt-10 border-t border-border pt-6">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">
              Withdraw listing
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Withdraw this listing?</AlertDialogTitle>
              <AlertDialogDescription>
                It will be hidden from the marketplace. You can re-list it any time from My listings.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  await updateListing(listing.id, { status: "withdrawn" });
                  toast.success("Listing withdrawn");
                  navigate({ to: "/market/mine" });
                }}
              >
                Withdraw
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Link to="/market/$id" params={{ id: listing.id }} className="ml-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
          Cancel
        </Link>
      </div>
    </div>
  );
}
