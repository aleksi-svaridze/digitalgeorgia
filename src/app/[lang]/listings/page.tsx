import { SearchXIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { ListingGrid } from "@/components/ListingGrid";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getPublicListings } from "@/lib/listings";
import { filterListings, parseFilters } from "@/lib/search";
import { ListingFilters } from "./ListingFilters";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/listings", i18n.t.header.catalogue);
}

async function Results({ searchParams }: Pick<PageProps<"/[lang]/listings">, "searchParams">) {
  const { t, href } = await getI18n();
  const filters = parseFilters(await searchParams);
  const all = await getPublicListings();
  const listings = filterListings(all, filters, t.labels);

  return (
    <>
      {/* The key resets the form fields when the filters change through a link. */}
      <ListingFilters key={JSON.stringify(filters)} filters={filters} />
      <p className="mt-8 mb-4 text-muted-foreground" role="status">
        {t.catalogue.found} {listings.length}
      </p>
      {listings.length > 0 ? (
        <ListingGrid listings={listings} />
      ) : (
        <Empty className="bg-muted py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle className="text-lg">{all.length > 0 ? t.catalogue.emptyTitle : t.catalogue.none}</EmptyTitle>
            {all.length > 0 && <EmptyDescription>{t.catalogue.emptyText}</EmptyDescription>}
          </EmptyHeader>
          <EmptyContent>
            <Link href={href(all.length > 0 ? "/listings" : "/dashboard/listings/new")} className={buttonVariants()}>
              {all.length > 0 ? t.catalogue.clear : t.header.addLong}
            </Link>
          </EmptyContent>
        </Empty>
      )}
    </>
  );
}

export default async function ListingsPage({ searchParams }: PageProps<"/[lang]/listings">) {
  const { t } = await getI18n();

  return (
    <Container className="py-10">
      <h1 className="mb-6 text-3xl font-bold">{t.header.catalogue}</h1>
      <Suspense fallback={<p className="min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
