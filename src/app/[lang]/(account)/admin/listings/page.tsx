import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingRow } from "@/components/ListingRow";
import { parseStatus, StatusTabs } from "@/components/StatusTabs";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getAllListings, requireAdmin } from "@/lib/review";

type Props = PageProps<"/[lang]/admin/listings">;

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/admin/listings", i18n.t.account.allListings);
}

async function AllListings({ searchParams }: Pick<Props, "searchParams">) {
  await requireAdmin();
  const { t, formatDate } = await getI18n();
  const status = parseStatus((await searchParams).status);
  const listings = await getAllListings();
  const shown = listings.filter((listing) => !status || listing.status === status);

  return (
    <>
      <StatusTabs path="/admin/listings" listings={listings} active={status} />
      {shown.length === 0 && <p className="py-10 text-muted-foreground">{t.catalogue.none}</p>}
      <ul className="divide-y">
        {shown.map((listing) => (
          <ListingRow key={listing.id} listing={listing} details={[listing.seller.name, formatDate(listing.created_at)]} />
        ))}
      </ul>
    </>
  );
}

export default async function AllListingsPage({ searchParams }: Props) {
  const { t } = await getI18n();
  return (
    <>
      <h1 className="text-2xl font-bold">{t.account.allListings}</h1>
      <Suspense fallback={<p className="mt-6 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <AllListings searchParams={searchParams} />
      </Suspense>
    </>
  );
}
