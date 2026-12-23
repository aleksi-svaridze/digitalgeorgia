import Link from "next/link";
import { listingKind } from "@/components/ListingCard";
import { ListingPreview } from "@/components/ListingPreview";
import { StatusBadge } from "@/components/StatusBadge";
import { getI18n } from "@/i18n/server";
import type { SavedListing } from "@/lib/my-listings";

type Props = { listing: SavedListing; details?: string[]; note?: React.ReactNode; children?: React.ReactNode };

/** One listing in a list of the seller's or the admin's. Published ones link to their public page. */
export async function ListingRow({ listing, details = [], note, children }: Props) {
  const { t, href, formatListingPrice } = await getI18n();
  const isPublic = listing.status === "approved" || listing.status === "sold";

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
      <ListingPreview listing={listing} label={t.labels.preview} sizes="96px" className="w-24 shrink-0 self-start rounded-md" />
      <div className="min-w-0 flex-1 basis-48">
        <h2 className="font-semibold wrap-anywhere">
          {isPublic ? (
            <Link href={href(`/listings/${listing.id}`)} className="underline-offset-4 hover:underline">{listing.title}</Link>
          ) : (
            listing.title
          )}
        </h2>
        <p className="mt-0.5 mb-2 text-sm text-muted-foreground">
          {[listingKind(listing, t), formatListingPrice(listing), ...details].join(", ")}
        </p>
        <StatusBadge status={listing.status} />
        {note}
      </div>
      {children}
    </li>
  );
}
