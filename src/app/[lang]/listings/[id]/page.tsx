import { BadgeCheckIcon, MessageCircleIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { listingKind } from "@/components/ListingCard";
import { ListingGrid } from "@/components/ListingGrid";
import { ListingPreview } from "@/components/ListingPreview";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getDemo, publicListingIds } from "@/lib/demo";
import { listingsHref } from "@/lib/search";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return publicListingIds.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/listings/[id]">): Promise<Metadata> {
  const { id } = await params;
  const i18n = await getI18n();
  const listing = getDemo(i18n.locale).publicListings.find((item) => item.id === id);
  if (!listing) return { title: i18n.t.notFound.listing };
  return {
    ...pageMetadata(i18n, `/listings/${id}`, listing.title),
    description: listing.description.split("\n")[0],
  };
}

export default async function ListingPage({ params }: PageProps<"/[lang]/listings/[id]">) {
  const { id } = await params;
  const { locale, t, href, formatNumber, formatPrice, formatDate } = await getI18n();
  const { publicListings } = getDemo(locale);
  const listing = publicListings.find((item) => item.id === id);
  if (!listing) notFound();

  const sold = listing.status === "sold";
  const metrics = [
    {
      label: t.labels.revenue,
      value: listing.monthly_revenue && formatPrice(listing.monthly_revenue, listing.currency),
      verified: listing.monthly_revenue_verified,
    },
    {
      label: t.labels.visits,
      value: listing.monthly_traffic && formatNumber(listing.monthly_traffic),
      verified: listing.monthly_traffic_verified,
    },
    {
      label: t.labels.downloads,
      value: listing.downloads && formatNumber(listing.downloads),
      verified: listing.downloads_verified,
    },
  ].filter(({ value }) => value);

  const facts = [
    { label: t.listing.type, value: listingKind(listing, t) },
    { label: t.listing.hosting, value: listing.hosting },
    { label: t.listing.added, value: formatDate(listing.created_at) },
    { label: t.listing.seller, value: listing.seller_name },
  ].filter(({ value }) => value);

  const similar = publicListings
    .filter((item) => item.id !== id && item.asset_type === listing.asset_type && item.status === "approved")
    .slice(0, 3);

  return (
    <Container className="py-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href={href("/listings")} />}>{t.header.catalogue}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href={href(listingsHref({ type: listing.asset_type, category: listing.category }))} />}>
              {listingKind(listing, t)}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{listing.title.split(":")[0]}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="lg:col-start-1">
          <ListingPreview listing={listing} label={t.labels.preview} className="rounded-xl" />
          <h1 className="mt-8 text-2xl leading-tight font-bold text-balance sm:text-3xl">{listing.title}</h1>
        </div>

        <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Card className="py-6 lg:sticky lg:top-24">
            <CardContent className="px-6">
              {sold && <Badge className="mb-3 h-7 px-3">{t.labels.statuses.sold}</Badge>}
              <p className="text-3xl font-bold">{formatPrice(listing.price, listing.currency)}</p>
              {sold ? (
                <p className="mt-4 text-muted-foreground">{t.listing.soldNote}</p>
              ) : (
                <>
                  <Link href={href("/messages")} className={cn(buttonVariants({ size: "lg" }), "mt-5 w-full px-3")}>
                    <MessageCircleIcon />
                    {t.listing.contact}
                  </Link>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {t.listing.paymentNote}
                  </p>
                </>
              )}
              <dl className="mt-6 grid gap-3 border-t pt-5">
                {facts.map(({ label, value }) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </aside>

        <div className="lg:col-start-1">
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-3">
            {metrics.map(({ label, value, verified }) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground first-letter:uppercase">{label}</dt>
                <dd className="mt-1 text-2xl font-bold">{value}</dd>
                <dd className={cn("mt-1 flex items-center gap-1 text-sm", verified ? "font-medium text-primary" : "text-muted-foreground")}>
                  {verified && <BadgeCheckIcon className="size-4" aria-hidden />}
                  {verified ? t.listing.verified : t.listing.unverified}
                </dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 text-xl font-bold">{t.listing.description}</h2>
          <p className="mt-3 max-w-prose text-base leading-relaxed whitespace-pre-line">{listing.description}</p>

          <h2 className="mt-10 text-xl font-bold">{t.listing.technologies}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {listing.tech_stack.map((tech) => (
              <li key={tech}>
                <Badge variant="secondary" className="h-8 px-3 text-sm">{tech}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h2 className="mt-16 mb-6 text-2xl font-bold">{t.listing.similar}</h2>
      <ListingGrid listings={similar} />
    </Container>
  );
}
