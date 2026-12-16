import Link from "next/link";
import { ListingPreview } from "@/components/ListingPreview";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  APP_PLATFORM_LABELS,
  LISTING_STATUS_LABELS,
  WEBSITE_CATEGORY_LABELS,
} from "@/lib/constants";
import type { Listing } from "@/lib/demo";
import { formatNumber, formatPrice } from "@/lib/format";

/** "SaaS" for a website, "iOS" for an app. */
export function listingKind({ category, platform }: Listing) {
  if (platform) return `აპლიკაცია, ${APP_PLATFORM_LABELS[platform]}`;
  return category ? WEBSITE_CATEGORY_LABELS[category] : "ვებსაიტი";
}

export function ListingCard({ listing }: { listing: Listing }) {
  const sold = listing.status === "sold";
  const audience = listing.platform
    ? { label: "ჩამოტვირთვა", value: listing.downloads }
    : { label: "ვიზიტი თვეში", value: listing.monthly_traffic };

  return (
    <Card className="group relative gap-0 py-0 transition-shadow hover:shadow-lg has-focus-visible:ring-3 has-focus-visible:ring-ring">
      <ListingPreview listing={listing} className={sold ? "opacity-50" : undefined} />
      {sold && (
        <Badge className="absolute top-3 right-3 h-7 px-3">{LISTING_STATUS_LABELS.sold}</Badge>
      )}
      <CardContent className="flex flex-1 flex-col p-5">
        <p className="text-sm text-muted-foreground">{listingKind(listing)}</p>
        <h3 className="mt-1 text-base leading-snug font-semibold">
          <Link
            href={`/listings/${listing.id}`}
            className="outline-none group-hover:text-primary after:absolute after:inset-0"
          >
            {listing.title}
          </Link>
        </h3>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-1 pt-5">
          <p className="text-xl font-bold">{formatPrice(listing.price, listing.currency)}</p>
          {audience.value !== undefined && (
            <p className="text-sm text-muted-foreground">
              {formatNumber(audience.value)} {audience.label}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
