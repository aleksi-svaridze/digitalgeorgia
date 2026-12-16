import { PencilIcon, PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { listingKind } from "@/components/ListingCard";
import { ListingPreview } from "@/components/ListingPreview";
import { StatusBadge } from "@/components/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { myListings } from "@/lib/demo";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "კაბინეტი" };

export default function DashboardPage() {
  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">ჩემი განცხადებები</h1>
        <Link href="/dashboard/listings/new" className={buttonVariants()}>
          <PlusIcon />
          დამატება
        </Link>
      </div>

      <ul className="mt-8 divide-y border-y">
        {myListings.map((listing) => (
          <li key={listing.id} className="grid items-center gap-x-6 gap-y-4 py-5 sm:grid-cols-[160px_minmax(0,1fr)_auto]">
            <ListingPreview listing={listing} className="rounded-lg" />
            <div>
              <StatusBadge status={listing.status} />
              <h2 className="mt-2 font-semibold">{listing.title}</h2>
              <p className="mt-1 text-muted-foreground">
                {listingKind(listing)}, {formatPrice(listing.price, listing.currency)}
              </p>
              {listing.rejection_reason && (
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-destructive">
                  მიზეზი: {listing.rejection_reason}
                </p>
              )}
            </div>
            <Link
              href={`/dashboard/listings/${listing.id}/edit`}
              aria-label={`რედაქტირება: ${listing.title}`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <PencilIcon />
              რედაქტირება
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
