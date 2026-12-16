import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { Container } from "@/components/Container";
import { listingKind } from "@/components/ListingCard";
import { ListingPreview } from "@/components/ListingPreview";
import { Button } from "@/components/ui/button";
import { demoListings } from "@/lib/demo";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "ადმინ პანელი" };

const pending = demoListings.filter(({ status }) => status === "pending");

export default function AdminPage() {
  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold">დასამტკიცებელი განცხადებები</h1>
      <div className="mt-6">
        <ComingSoon id="admin-note">
          დამტკიცება და უარყოფა მალე ჩაირთვება. მაშინ ამ გვერდს მხოლოდ ადმინისტრატორი ნახავს.
        </ComingSoon>
      </div>
      <ul className="mt-6 divide-y border-y">
        {pending.map((listing) => (
          <li key={listing.id} className="grid gap-6 py-6 md:grid-cols-[280px_minmax(0,1fr)]">
            <ListingPreview listing={listing} className="rounded-lg" />
            <div>
              <h2 className="text-lg font-semibold">{listing.title}</h2>
              <p className="mt-1 text-muted-foreground">
                {listingKind(listing)}, {formatPrice(listing.price, listing.currency)}, {listing.seller_name}
              </p>
              <p className="mt-3 max-w-prose leading-relaxed">{listing.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button disabled aria-describedby="admin-note">დამტკიცება</Button>
                <Button disabled variant="outline" aria-describedby="admin-note">უარყოფა</Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Container>
  );
}
