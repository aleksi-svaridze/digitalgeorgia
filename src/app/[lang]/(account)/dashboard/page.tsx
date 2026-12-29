import { ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { countStatuses } from "@/components/StatusTabs";
import { buttonVariants } from "@/components/ui/button";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getUnreadCount } from "@/lib/chat";
import { LISTING_STATUSES } from "@/lib/constants";
import { getMyListings } from "@/lib/my-listings";
import { getPendingCount } from "@/lib/review";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/dashboard", i18n.t.account.overview);
}

type RowProps = { href: string; label: string; note?: string; count?: number };

function Row({ href, label, note, count }: RowProps) {
  return (
    <li>
      <Link href={href} className="flex min-h-13 items-center gap-3 py-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring">
        <span className="min-w-0 flex-1 wrap-anywhere">
          {label}
          {note && <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{note}</span>}
        </span>
        {count !== undefined && <span className="font-semibold tabular-nums">{count}</span>}
        <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    </li>
  );
}

async function Overview() {
  const { locale, t, href, localize } = await getI18n();
  const [listings, unread, pending] = await Promise.all([getMyListings(locale), getUnreadCount(), getPendingCount()]);
  const counts = countStatuses(listings);

  const attention: (RowProps & { key: string })[] = [
    ...(pending > 0 ? [{ key: "pending", href: href("/admin"), label: t.admin.heading, count: pending }] : []),
    ...(unread > 0 ? [{ key: "unread", href: href("/messages"), label: t.dashboard.unread, count: unread }] : []),
    ...listings
      .filter(({ status }) => status === "rejected")
      .map(localize)
      .map(({ id, title, rejection_reason }) => ({
        key: id,
        href: href(`/dashboard/listings/${id}/edit`),
        label: `${t.labels.statuses.rejected}: ${title}`,
        note: `${t.dashboard.reason} ${rejection_reason}`,
      })),
  ];

  return (
    <>
      <h2 className="mt-6 text-lg font-semibold">{t.dashboard.attention}</h2>
      {attention.length === 0 && <p className="mt-2 text-muted-foreground">{t.dashboard.allGood}</p>}
      <ul className="mt-2 divide-y border-y empty:hidden">
        {attention.map(({ key, ...row }) => (
          <Row key={key} {...row} />
        ))}
      </ul>

      <h2 className="mt-10 text-lg font-semibold">{t.dashboard.myListings}</h2>
      {listings.length === 0 ? (
        <>
          <p className="mt-2 text-muted-foreground">{t.dashboard.emptyText}</p>
          <Link href={href("/dashboard/listings/new")} className={buttonVariants({ className: "mt-4" })}>{t.header.addLong}</Link>
        </>
      ) : (
        <ul className="mt-2 divide-y border-y">
          {LISTING_STATUSES.map((status) => (
            <Row key={status} href={href(`/dashboard/listings?status=${status}`)} label={t.labels.statuses[status]} count={counts[status]} />
          ))}
        </ul>
      )}
    </>
  );
}

export default async function DashboardPage() {
  const { t } = await getI18n();
  return (
    <>
      <h1 className="text-2xl font-bold">{t.account.overview}</h1>
      <Suspense fallback={<p className="mt-6 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <Overview />
      </Suspense>
    </>
  );
}
