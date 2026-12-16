import { PencilIcon, PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { listingKind } from "@/components/ListingCard";
import { ListingPreview } from "@/components/ListingPreview";
import { StatusBadge } from "@/components/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getDemo } from "@/lib/demo";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/dashboard", i18n.t.dashboard.title);
}

export default async function DashboardPage() {
  const { locale, t, href, formatPrice } = await getI18n();

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">{t.dashboard.myListings}</h1>
        <Link href={href("/dashboard/listings/new")} className={buttonVariants()}>
          <PlusIcon />
          {t.dashboard.add}
        </Link>
      </div>

      <ul className="mt-8 divide-y border-y">
        {getDemo(locale).myListings.map((listing) => (
          <li key={listing.id} className="grid items-center gap-x-6 gap-y-4 py-5 sm:grid-cols-[160px_minmax(0,1fr)_auto]">
            <ListingPreview listing={listing} label={t.labels.preview} className="rounded-lg" />
            <div>
              <StatusBadge status={listing.status} />
              <h2 className="mt-2 font-semibold">{listing.title}</h2>
              <p className="mt-1 text-muted-foreground">
                {listingKind(listing, t)}, {formatPrice(listing.price, listing.currency)}
              </p>
              {listing.rejection_reason && (
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-destructive">
                  {t.dashboard.reason} {listing.rejection_reason}
                </p>
              )}
            </div>
            <Link
              href={href(`/dashboard/listings/${listing.id}/edit`)}
              aria-label={`${t.dashboard.edit}: ${listing.title}`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <PencilIcon />
              {t.dashboard.edit}
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
