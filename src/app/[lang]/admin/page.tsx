import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { Container } from "@/components/Container";
import { listingKind } from "@/components/ListingCard";
import { ListingPreview } from "@/components/ListingPreview";
import { Button } from "@/components/ui/button";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getDemo } from "@/lib/demo";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/admin", i18n.t.admin.title);
}

export default async function AdminPage() {
  const { locale, t, formatPrice } = await getI18n();

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold">{t.admin.heading}</h1>
      <div className="mt-6">
        <ComingSoon id="admin-note">
          {t.admin.soon}
        </ComingSoon>
      </div>
      <ul className="mt-6 divide-y border-y">
        {getDemo(locale).pendingListings.map((listing) => (
          <li key={listing.id} className="grid gap-6 py-6 md:grid-cols-[280px_minmax(0,1fr)]">
            <ListingPreview listing={listing} label={t.labels.preview} className="rounded-lg" />
            <div>
              <h2 className="text-lg font-semibold">{listing.title}</h2>
              <p className="mt-1 text-muted-foreground">
                {listingKind(listing, t)}, {formatPrice(listing.price, listing.currency)}, {listing.seller_name}
              </p>
              <p className="mt-3 max-w-prose leading-relaxed">{listing.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button disabled aria-describedby="admin-note">{t.admin.approve}</Button>
                <Button disabled variant="outline" aria-describedby="admin-note">{t.admin.reject}</Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Container>
  );
}
