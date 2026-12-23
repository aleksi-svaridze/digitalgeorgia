import { CircleCheckIcon, ExternalLinkIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { listingKind } from "@/components/ListingCard";
import { ListingImages } from "@/components/ListingImages";
import { ListingMetrics } from "@/components/ListingMetrics";
import { ReviewForm } from "@/components/ReviewForm";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getPendingListings, isAdmin } from "@/lib/review";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/admin", i18n.t.admin.title);
}

async function ReviewQueue() {
  if (!(await isAdmin())) notFound();
  const { t, formatListingPrice, formatDate } = await getI18n();
  const listings = await getPendingListings();

  return (
    <>
      <h1 className="text-3xl font-bold">{t.admin.heading}</h1>
      {listings.length === 0 && (
        <Empty className="mt-8 bg-muted py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CircleCheckIcon />
            </EmptyMedia>
            <EmptyTitle className="text-lg">{t.admin.empty}</EmptyTitle>
          </EmptyHeader>
        </Empty>
      )}
      <ul className="mt-6 divide-y border-y empty:hidden">
        {listings.map((listing) => (
          <li key={listing.id} className="py-8 wrap-anywhere">
            <h2 className="text-lg font-semibold">{listing.title}</h2>
            <p className="mt-1 text-muted-foreground">
              {[
                listingKind(listing, t),
                formatListingPrice(listing),
                listing.seller.name,
                formatDate(listing.updated_at),
              ].join(", ")}
            </p>
            {listing.expires_on && (
              <>
                <p className="mt-1 text-muted-foreground">
                  {[listing.registrar, `${t.listing.expires}: ${formatDate(listing.expires_on)}`].filter(Boolean).join(", ")}
                </p>
                <p className="mt-3 max-w-prose rounded-lg bg-secondary px-4 py-3 text-sm leading-relaxed text-secondary-foreground">
                  {t.admin.domainNote}
                </p>
              </>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { label: t.listing.openWebsite, url: listing.live_url },
                { label: "App Store", url: listing.app_store_url },
                { label: "Google Play", url: listing.play_store_url },
              ].map(
                ({ label, url }) =>
                  url && (
                    // The full address is shown, so the admin sees where it leads before opening it.
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className={buttonVariants({ variant: "outline", className: "h-auto max-w-full py-2 whitespace-normal" })}
                    >
                      {label}: {url}
                      <ExternalLinkIcon />
                    </a>
                  ),
              )}
            </div>
            <ListingImages listing={listing} label={t.form.image} className="mt-4" />
            <p className="mt-4 max-w-prose leading-relaxed whitespace-pre-line">{listing.description}</p>
            <p className="mt-4 text-sm text-muted-foreground">
              {[...listing.tech_stack, listing.hosting].filter(Boolean).join(", ")}
            </p>
            <div className="mt-4">
              <ListingMetrics listing={listing} />
            </div>
            <ReviewForm id={listing.id} updatedAt={listing.updated_at} title={listing.title} t={t.admin} failed={t.form.failed} />
          </li>
        ))}
      </ul>
    </>
  );
}

export default async function AdminPage() {
  const { t } = await getI18n();

  return (
    <Container className="py-10">
      <Suspense fallback={<p className="min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <ReviewQueue />
      </Suspense>
    </Container>
  );
}
