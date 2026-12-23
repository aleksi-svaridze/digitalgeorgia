import Link from "next/link";
import { ListingMetrics } from "@/components/ListingMetrics";
import { ListingPreview } from "@/components/ListingPreview";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Dictionary } from "@/i18n/dictionaries/ka";
import { getI18n } from "@/i18n/server";
import type { Listing } from "@/lib/listings";

/** "SaaS" for a website, "App, iOS" for an app, "Domain" for a domain. */
export function listingKind({ asset_type, category, platform }: Pick<Listing, "asset_type" | "category" | "platform">, { labels }: Dictionary) {
  if (platform) return `${labels.types[asset_type]}, ${labels.platforms[platform]}`;
  if (asset_type === "website") return labels.categories[category ?? "other"];
  return labels.types[asset_type];
}

export async function ListingCard({ listing }: { listing: Listing }) {
  const { t, href, formatListingPrice } = await getI18n();
  const sold = listing.status === "sold";

  return (
    <Card className="group relative gap-0 py-0 transition-shadow hover:shadow-lg has-focus-visible:ring-3 has-focus-visible:ring-ring">
      <ListingPreview listing={listing} label={t.labels.preview} className={sold ? "opacity-50" : undefined} />
      {sold && (
        <Badge className="absolute top-3 right-3 h-7 px-3">{t.labels.statuses.sold}</Badge>
      )}
      <CardContent className="flex flex-1 flex-col p-5">
        <p className="text-sm text-muted-foreground">{listingKind(listing, t)}</p>
        <h3 className="mt-1 text-base leading-snug font-semibold wrap-anywhere">
          <Link
            href={href(`/listings/${listing.id}`)}
            className="outline-none group-hover:text-primary after:absolute after:inset-0"
          >
            {listing.title}
          </Link>
        </h3>
        <p className="mt-auto pt-4 text-xl font-bold">{formatListingPrice(listing)}</p>
        <div className="mt-4 border-t pt-4 has-[dl:empty]:hidden">
          <ListingMetrics listing={listing} compact />
        </div>
      </CardContent>
    </Card>
  );
}
