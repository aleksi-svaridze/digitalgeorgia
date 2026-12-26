import { ListingCard } from "@/components/ListingCard";
import type { Listing } from "@/lib/listings";
import { cn } from "@/lib/utils";

export function ListingGrid({ listings, className }: { listings: Listing[]; className?: string }) {
  return (
    <ul className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {listings.map((listing) => (
        <li key={listing.id} className="grid">
          <ListingCard listing={listing} />
        </li>
      ))}
    </ul>
  );
}
