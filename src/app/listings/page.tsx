import { SearchXIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { ListingGrid } from "@/components/ListingGrid";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { publicListings } from "@/lib/demo";
import { filterListings, parseFilters } from "@/lib/search";
import { ListingFilters } from "./ListingFilters";

export const metadata: Metadata = { title: "კატალოგი" };

async function Results({ searchParams }: Pick<PageProps<"/listings">, "searchParams">) {
  const filters = parseFilters(await searchParams);
  const listings = filterListings(publicListings, filters);

  return (
    <>
      {/* The key resets the form fields when the filters change through a link. */}
      <ListingFilters key={JSON.stringify(filters)} filters={filters} />
      <p className="mt-8 mb-4 text-muted-foreground" role="status">
        ნაპოვნია {listings.length} განცხადება
      </p>
      {listings.length > 0 ? (
        <ListingGrid listings={listings} />
      ) : (
        <Empty className="bg-muted py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle className="text-lg">ასეთი განცხადება ვერ მოიძებნა</EmptyTitle>
            <EmptyDescription>სცადეთ სხვა სიტყვა ან გაზარდეთ ფასის ზღვარი.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/listings" className={buttonVariants()}>
              ფილტრების გასუფთავება
            </Link>
          </EmptyContent>
        </Empty>
      )}
    </>
  );
}

export default function ListingsPage({ searchParams }: PageProps<"/listings">) {
  return (
    <Container className="py-10">
      <h1 className="mb-6 text-3xl font-bold">კატალოგი</h1>
      <Suspense fallback={<p className="min-h-screen text-muted-foreground">იტვირთება…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
