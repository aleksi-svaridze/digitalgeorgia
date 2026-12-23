import { CircleCheckIcon, PencilIcon, PlusIcon, ShieldCheckIcon, StoreIcon, Trash2Icon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ConfirmAction } from "@/components/ConfirmAction";
import { Container } from "@/components/Container";
import { listingKind } from "@/components/ListingCard";
import { StatusBadge } from "@/components/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { getI18n, pageMetadata } from "@/i18n/server";
import { isOffer } from "@/lib/constants";
import { getMyListings } from "@/lib/my-listings";
import { isAdmin } from "@/lib/review";
import { deleteListing, markSold } from "./actions";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/dashboard", i18n.t.dashboard.title);
}

async function AdminLink() {
  const { t, href } = await getI18n();
  if (!(await isAdmin())) return null;
  return (
    <Link href={href("/admin")} className={buttonVariants({ variant: "outline" })}>
      <ShieldCheckIcon />
      {t.admin.title}
    </Link>
  );
}

async function MyListings() {
  const { locale, t, href, formatListingPrice } = await getI18n();
  const listings = await getMyListings(locale);

  if (listings.length === 0) {
    return (
      <Empty className="mt-8 bg-muted py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <StoreIcon />
          </EmptyMedia>
          <EmptyTitle className="text-lg">{t.dashboard.emptyTitle}</EmptyTitle>
          <EmptyDescription>{t.dashboard.emptyText}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href={href("/dashboard/listings/new")} className={buttonVariants()}>
            {t.header.addLong}
          </Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <ul className="mt-8 divide-y border-y">
      {listings.map((listing) => (
        <li key={listing.id} className="grid items-center gap-x-6 gap-y-4 py-5 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <StatusBadge status={listing.status} />
            <h2 className="mt-2 font-semibold wrap-anywhere">{listing.title}</h2>
            <p className="mt-1 text-muted-foreground">
              {listingKind(listing, t)}, {formatListingPrice(listing)}
            </p>
            {listing.rejection_reason && (
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-destructive">
                {t.dashboard.reason} {listing.rejection_reason}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {listing.status === "approved" && !isOffer(listing.asset_type) && (
              <ConfirmAction
                action={markSold.bind(null, listing.id)}
                locale={locale}
                question={t.dashboard.soldConfirm}
                failed={t.form.failed}
                variant="outline"
                aria-label={`${t.dashboard.sold}: ${listing.title}`}
              >
                <CircleCheckIcon />
                {t.dashboard.sold}
              </ConfirmAction>
            )}
            <Link
              href={href(`/dashboard/listings/${listing.id}/edit`)}
              aria-label={`${t.dashboard.edit}: ${listing.title}`}
              className={buttonVariants({ variant: "outline" })}
            >
              <PencilIcon />
              {t.dashboard.edit}
            </Link>
            <ConfirmAction
              action={deleteListing.bind(null, listing.id)}
              locale={locale}
              question={t.dashboard.deleteConfirm}
              failed={t.form.failed}
              variant="destructive"
              aria-label={`${t.dashboard.delete}: ${listing.title}`}
            >
              <Trash2Icon />
              {t.dashboard.delete}
            </ConfirmAction>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function DashboardPage() {
  const { t, href } = await getI18n();

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">{t.dashboard.myListings}</h1>
        <div className="flex flex-wrap gap-2">
          <Suspense>
            <AdminLink />
          </Suspense>
          <Link href={href("/dashboard/listings/new")} className={buttonVariants()}>
            <PlusIcon />
            {t.dashboard.add}
          </Link>
        </div>
      </div>
      <Suspense fallback={<p className="mt-8 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <MyListings />
      </Suspense>
    </Container>
  );
}
