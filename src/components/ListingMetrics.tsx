import { BadgeCheckIcon } from "lucide-react";
import { getI18n } from "@/i18n/server";
import type { Listing } from "@/lib/listings";
import { cn } from "@/lib/utils";

/** Revenue and audience, each marked as verified or stated by the seller. */
export async function ListingMetrics({ listing, compact }: { listing: Omit<Listing, "seller_name">; compact?: boolean }) {
  const { t, formatNumber, formatPrice } = await getI18n();
  const metrics = [
    {
      label: t.labels.revenue,
      value: listing.monthly_revenue && formatPrice(listing.monthly_revenue, listing.currency),
      verified: listing.monthly_revenue_verified,
    },
    {
      label: t.labels.visits,
      value: listing.monthly_traffic && formatNumber(listing.monthly_traffic),
      verified: listing.monthly_traffic_verified,
    },
    {
      label: t.labels.downloads,
      value: listing.downloads && formatNumber(listing.downloads),
      verified: listing.downloads_verified,
    },
  ].filter(({ value }) => value);

  return (
    <dl className={cn("grid", compact ? "grid-cols-2 gap-x-4" : "gap-x-8 gap-y-5 sm:grid-cols-3")}>
      {metrics.map(({ label, value, verified }) => (
        // Shared rows keep the numbers level when a label wraps.
        <div key={label} className="row-span-3 grid grid-rows-subgrid gap-y-1">
          <dt className="text-sm text-muted-foreground first-letter:uppercase">{label}</dt>
          <dd className={cn("tabular-nums", compact ? "text-base font-semibold" : "text-2xl font-bold")}>{value}</dd>
          <dd className={cn("flex items-center gap-1 text-sm", verified ? "font-medium text-primary" : "text-muted-foreground")}>
            {verified && <BadgeCheckIcon className="size-4 shrink-0" aria-hidden />}
            {verified ? t.listing.verified : t.listing.unverified}
          </dd>
        </div>
      ))}
    </dl>
  );
}
