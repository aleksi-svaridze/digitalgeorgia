import { PencilIcon, PlusIcon, StoreIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListingMenu } from "@/components/ListingMenu";
import { ListingRow } from "@/components/ListingRow";
import { countStatuses, parseStatus, StatusTabs } from "@/components/StatusTabs";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { getI18n, pageMetadata } from "@/i18n/server";
import { isOffer } from "@/lib/constants";
import { getMyListings } from "@/lib/my-listings";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/dashboard", i18n.t.dashboard.title);
}

type Props = PageProps<"/[lang]/dashboard">;

async function MyListings({ searchParams }: Pick<Props, "searchParams">) {
  const { locale, t, href, localize } = await getI18n();
  const listings = (await getMyListings(locale)).map(localize);
  const status = parseStatus((await searchParams).status);

  if (listings.length === 0) {
    return (
      <Empty className="mt-8 bg-muted py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <StoreIcon />
          </EmptyMedia>
          <EmptyTitle className="text-lg">{t.dashboard.emptyTitle}</EmptyTitle>
          <EmptyDescription>{t.dashboard.emptyText}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href={href("/dashboard/listings/new")} className={buttonVariants()}>
            {t.header.addLong}
          </Link>
        </EmptyContent>
      </Empty>
    );
  }

  const shown = listings.filter((listing) => !status || listing.status === status);
  return (
    <>
      <StatusTabs
        link={(item) => (item ? `/dashboard?status=${item}` : "/dashboard")}
        counts={countStatuses(listings)}
        active={status}
      />
      {shown.length === 0 && <p className="py-10 text-muted-foreground">{t.catalogue.none}</p>}
      <ul className="divide-y">
        {shown.map((listing) => (
          <ListingRow
            key={listing.id}
            listing={listing}
            note={
              listing.rejection_reason && (
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-destructive">
                  {t.dashboard.reason} {listing.rejection_reason}
                </p>
              )
            }
          >
            <div className="flex flex-wrap items-center gap-1">
              <Link
                href={href(`/dashboard/listings/${listing.id}/edit`)}
                aria-label={`${t.dashboard.edit}: ${listing.title}`}
                className={buttonVariants({ variant: "outline" })}
              >
                <PencilIcon />
                {t.dashboard.edit}
              </Link>
              <ListingMenu
                id={listing.id}
                title={listing.title}
                canSell={listing.status === "approved" && !isOffer(listing.asset_type)}
                locale={locale}
                t={t.dashboard}
                failed={t.form.failed}
              />
            </div>
          </ListingRow>
        ))}
      </ul>
    </>
  );
}

export default async function DashboardPage({ searchParams }: Props) {
  const { t, href } = await getI18n();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.dashboard.myListings}</h1>
        <Link href={href("/dashboard/listings/new")} className={buttonVariants()}>
          <PlusIcon />
          {t.dashboard.add}
        </Link>
      </div>
      <Suspense fallback={<p className="mt-8 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <MyListings searchParams={searchParams} />
      </Suspense>
    </>
  );
}
