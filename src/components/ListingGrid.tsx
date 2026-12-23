import { ListingCard } from "@/components/ListingCard";
import type { Listing } from "@/lib/listings";

export function ListingGrid({ listings }: { listings: Listing[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <li key={listing.id} className="grid">
          <ListingCard listing={listing} />
        </li>
      ))}
    </ul>
  );
}
