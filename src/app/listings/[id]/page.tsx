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
import { LISTING_STATUS_LABELS } from "@/lib/constants";
import { publicListings } from "@/lib/demo";
import { formatNumber, formatPrice } from "@/lib/format";
import { listingsHref } from "@/lib/search";
import { cn } from "@/lib/utils";

const findPublic = (id: string) => publicListings.find((listing) => listing.id === id);

export function generateStaticParams() {
  return publicListings.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/listings/[id]">): Promise<Metadata> {
  const listing = findPublic((await params).id);
  return { title: listing?.title ?? "განცხადება ვერ მოიძებნა" };
}

export default async function ListingPage({ params }: PageProps<"/listings/[id]">) {
  const listing = findPublic((await params).id);
  if (!listing) notFound();

  const sold = listing.status === "sold";
  const metrics = [
    {
      label: "შემოსავალი თვეში",
      value: listing.monthly_revenue && formatPrice(listing.monthly_revenue, listing.currency),
      verified: listing.monthly_revenue_verified,
    },
    {
      label: "ვიზიტი თვეში",
      value: listing.monthly_traffic && formatNumber(listing.monthly_traffic),
      verified: listing.monthly_traffic_verified,
    },
    {
      label: "ჩამოტვირთვა",
      value: listing.downloads && formatNumber(listing.downloads),
      verified: listing.downloads_verified,
    },
  ].filter(({ value }) => value);

  const facts = [
    { label: "ტიპი", value: listingKind(listing) },
    { label: "ჰოსტინგი", value: listing.hosting },
    { label: "დამატებულია", value: listing.created_at.split("-").reverse().join(".") },
    { label: "გამყიდველი", value: listing.seller_name },
  ].filter(({ value }) => value);

  const similar = publicListings
    .filter(({ id, asset_type, status }) => id !== listing.id && asset_type === listing.asset_type && status === "approved")
    .slice(0, 3);

  return (
    <Container className="py-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/listings" />}>კატალოგი</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href={listingsHref({ type: listing.asset_type, category: listing.category })} />}>
              {listingKind(listing)}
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
          <ListingPreview listing={listing} className="rounded-xl" />
          <h1 className="mt-8 text-2xl leading-tight font-bold text-balance sm:text-3xl">{listing.title}</h1>
        </div>

        <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Card className="py-6 lg:sticky lg:top-24">
            <CardContent className="px-6">
              {sold && <Badge className="mb-3 h-7 px-3">{LISTING_STATUS_LABELS.sold}</Badge>}
              <p className="text-3xl font-bold">{formatPrice(listing.price, listing.currency)}</p>
              {sold ? (
                <p className="mt-4 text-muted-foreground">ეს პროექტი უკვე გაიყიდა.</p>
              ) : (
                <>
                  <Link href="/messages" className={cn(buttonVariants({ size: "lg" }), "mt-5 w-full px-3")}>
                    <MessageCircleIcon />
                    მისწერეთ გამყიდველს
                  </Link>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    გადახდა საიტზე არ ხდება. პირობებზე გამყიდველთან პირდაპირ თანხმდებით.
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
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-2xl font-bold">{value}</dd>
                <dd className={cn("mt-1 flex items-center gap-1 text-sm", verified ? "font-medium text-primary" : "text-muted-foreground")}>
                  {verified && <BadgeCheckIcon className="size-4" aria-hidden />}
                  {verified ? "დადასტურებული" : "გამყიდველის მონაცემი"}
                </dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 text-xl font-bold">აღწერა</h2>
          <p className="mt-3 max-w-prose text-base leading-relaxed whitespace-pre-line">{listing.description}</p>

          <h2 className="mt-10 text-xl font-bold">ტექნოლოგიები</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {listing.tech_stack.map((tech) => (
              <li key={tech}>
                <Badge variant="secondary" className="h-8 px-3 text-sm">{tech}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h2 className="mt-16 mb-6 text-2xl font-bold">მსგავსი პროექტები</h2>
      <ListingGrid listings={similar} />
    </Container>
  );
}
