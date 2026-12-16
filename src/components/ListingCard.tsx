import Link from "next/link";
import { ListingPreview } from "@/components/ListingPreview";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Dictionary } from "@/i18n/dictionaries/ka";
import { getI18n } from "@/i18n/server";
import type { Listing } from "@/lib/demo";

/** "SaaS" for a website, "iOS" for an app. */
export function listingKind({ category, platform }: Listing, { labels }: Dictionary) {
  if (platform) return `${labels.app}, ${labels.platforms[platform]}`;
  return labels.categories[category ?? "other"];
}

export async function ListingCard({ listing }: { listing: Listing }) {
  const { t, href, formatNumber, formatPrice } = await getI18n();
  const sold = listing.status === "sold";
  const audience = listing.platform
    ? { label: t.labels.downloads, value: listing.downloads }
    : { label: t.labels.visits, value: listing.monthly_traffic };

  return (
    <Card className="group relative gap-0 py-0 transition-shadow hover:shadow-lg has-focus-visible:ring-3 has-focus-visible:ring-ring">
      <ListingPreview listing={listing} label={t.labels.preview} className={sold ? "opacity-50" : undefined} />
      {sold && (
        <Badge className="absolute top-3 right-3 h-7 px-3">{t.labels.statuses.sold}</Badge>
      )}
      <CardContent className="flex flex-1 flex-col p-5">
        <p className="text-sm text-muted-foreground">{listingKind(listing, t)}</p>
        <h3 className="mt-1 text-base leading-snug font-semibold">
          <Link
            href={href(`/listings/${listing.id}`)}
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
