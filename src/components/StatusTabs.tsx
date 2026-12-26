import Link from "next/link";
import { getI18n } from "@/i18n/server";
import { LISTING_STATUSES, type ListingStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** The status in the address, or undefined for "all". */
export const parseStatus = (value: string | string[] | undefined) => LISTING_STATUSES.find((status) => status === value);

type Props = { link: (status?: ListingStatus) => string; counts: Record<ListingStatus, number>; active?: ListingStatus };

export const countStatuses = (listings: { status: ListingStatus }[]) =>
  Object.fromEntries(
    LISTING_STATUSES.map((status) => [status, listings.filter((listing) => listing.status === status).length]),
  ) as Record<ListingStatus, number>;

/** Links that filter a list of listings by status, each with its number. */
export async function StatusTabs({ link, counts, active }: Props) {
  const { t, href } = await getI18n();
  return (
    <nav aria-label={t.account.statusFilter} className="mt-4 flex flex-wrap gap-x-5 border-b">
      {[undefined, ...LISTING_STATUSES].map((status) => (
        <Link
          key={status ?? "all"}
          href={href(link(status))}
          aria-current={status === active ? "true" : undefined}
          className={cn(
            "-mb-px border-b-2 border-transparent py-2.5 text-sm outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring",
            status === active ? "border-primary font-semibold" : "text-muted-foreground",
          )}
        >
          {status ? t.labels.statuses[status] : t.catalogue.all}{" "}
          {status ? counts[status] : Object.values(counts).reduce((sum, count) => sum + count, 0)}
        </Link>
      ))}
    </nav>
  );
}
