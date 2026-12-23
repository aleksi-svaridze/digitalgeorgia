import { ArrowRightIcon, SmartphoneIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { listingKind } from "@/components/ListingCard";
import { ListingMetrics } from "@/components/ListingMetrics";
import { ListingPreview } from "@/components/ListingPreview";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getI18n } from "@/i18n/server";
import type { AssetType } from "@/lib/constants";
import { imageUrls } from "@/lib/images";
import type { Listing } from "@/lib/listings";
import { cn } from "@/lib/utils";

// Each type is shown by what its buyers look at first: a website by its look, a domain by its name,
// an app by its screen, hosting by its price, a service by the person behind it.

type Props = { listings: Listing[] };

const card =
  "group relative rounded-xl bg-card ring-1 ring-foreground/10 transition-shadow hover:shadow-lg has-focus-visible:ring-3 has-focus-visible:ring-ring motion-reduce:transition-none";

/** The title; its link covers the whole card. */
async function Title({ listing, className, children }: { listing: Listing; className?: string; children?: React.ReactNode }) {
  const { href } = await getI18n();
  return (
    <h3 className={cn("font-semibold wrap-anywhere", className)}>
      <Link href={href(`/listings/${listing.id}`)} className="outline-none group-hover:text-primary after:absolute after:inset-0">
        {children ?? listing.title}
      </Link>
    </h3>
  );
}

/** The newest website large, with its description and figures; the others below it. */
async function Websites({ listings: [first, ...rest] }: Props) {
  const { t, formatListingPrice } = await getI18n();
  return (
    <div className="grid gap-6">
      <article className={cn(card, "grid grid-cols-[minmax(0,1fr)] overflow-hidden lg:grid-cols-[3fr_2fr]")}>
        <ListingPreview listing={first} label={t.labels.preview} sizes="(min-width: 1024px) 660px, 100vw" className="lg:h-full" />
        <div className="flex flex-col p-5 sm:p-7">
          <p className="text-sm text-muted-foreground">{listingKind(first, t)}</p>
          <Title listing={first} className="mt-1 text-xl leading-snug sm:text-2xl" />
          <p className="mt-3 line-clamp-3 leading-relaxed text-muted-foreground">{first.description}</p>
          <div className="mt-5 has-[dl:empty]:hidden">
            <ListingMetrics listing={first} compact />
          </div>
          <p className="mt-auto pt-6 text-2xl font-bold">{formatListingPrice(first)}</p>
        </div>
      </article>
      {rest.length > 0 && (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((listing) => (
            <li key={listing.id} className={cn(card, "overflow-hidden")}>
              <ListingPreview listing={listing} label={t.labels.preview} />
              <div className="flex items-start justify-between gap-4 p-4">
                <div className="min-w-0">
                  <Title listing={listing} className="leading-snug" />
                  <p className="mt-1 text-sm text-muted-foreground">{listingKind(listing, t)}</p>
                </div>
                <p className="shrink-0 font-bold">{formatListingPrice(listing)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A price list without pictures: the name is the product. */
async function Domains({ listings }: Props) {
  const { t, formatDate, formatListingPrice } = await getI18n();
  return (
    <ul className="grid gap-x-12 border-t lg:grid-cols-2 lg:[&>li:nth-child(2)]:border-t-0">
      {listings.map((listing) => {
        const dot = listing.title.lastIndexOf(".");
        return (
          <li
            key={listing.id}
            className="group relative flex items-center gap-4 border-b py-5 has-focus-visible:ring-3 has-focus-visible:ring-ring"
          >
            <div className="min-w-0 flex-1">
              <Title listing={listing} className="text-xl sm:text-2xl">
                {dot > 0 ? (
                  <>
                    {listing.title.slice(0, dot)}
                    <span className="text-primary">{listing.title.slice(dot)}</span>
                  </>
                ) : undefined}
              </Title>
              {listing.expires_on && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {t.listing.expires}: {formatDate(listing.expires_on)}
                </p>
              )}
            </div>
            <p className="shrink-0 text-lg font-bold">{formatListingPrice(listing)}</p>
            <ArrowRightIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
          </li>
        );
      })}
    </ul>
  );
}

/** The app's screen in a phone, with its details beside it. */
async function Apps({ listings }: Props) {
  const { t, formatListingPrice, formatNumber } = await getI18n();
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => {
        const [screen] = imageUrls(listing.image_paths);
        return (
          <li key={listing.id} className={cn(card, "flex gap-5 p-5")}>
            <div className="relative aspect-9/17 w-24 shrink-0 self-start overflow-hidden rounded-2xl border-4 border-foreground/80 bg-secondary">
              {screen ? (
                <Image src={screen} alt={`${listing.title}, ${t.labels.preview}`} fill sizes="96px" className="object-cover object-top" />
              ) : (
                <SmartphoneIcon className="absolute inset-0 m-auto size-8 text-secondary-foreground" aria-hidden />
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <Title listing={listing} className="line-clamp-3 text-lg leading-snug" />
              <p className="mt-1 text-sm text-muted-foreground">{listing.platform && t.labels.platforms[listing.platform]}</p>
              {listing.downloads ? (
                <p className="mt-3 text-sm">
                  <span className="font-semibold tabular-nums">{formatNumber(listing.downloads)}</span> {t.labels.downloads}
                  <span className="block text-muted-foreground">
                    {listing.downloads_verified ? t.listing.verified : t.listing.unverified}
                  </span>
                </p>
              ) : null}
              <p className="mt-auto pt-4 text-xl font-bold">{formatListingPrice(listing)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Plans side by side: the monthly price first, then what the seller says it includes. */
async function Hosting({ listings }: Props) {
  const { formatListingPrice } = await getI18n();
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <li key={listing.id} className={cn(card, "flex flex-col p-6")}>
          <Title listing={listing} className="leading-snug" />
          <p className="mt-2 text-2xl font-bold text-balance">{formatListingPrice(listing)}</p>
          <p className="mt-4 line-clamp-5 border-t pt-4 leading-relaxed whitespace-pre-line text-muted-foreground">{listing.description}</p>
          <p className="mt-auto pt-5 text-sm">{listing.seller_name}</p>
        </li>
      ))}
    </ul>
  );
}

/** Who does the work, what they do, and with which tools. */
async function Services({ listings }: Props) {
  const { formatListingPrice } = await getI18n();
  return (
    <ul className="grid gap-6 lg:grid-cols-2">
      {listings.map((listing) => (
        <li key={listing.id} className={cn(card, "flex flex-col p-5 sm:p-6")}>
          <div className="flex items-center gap-3">
            <Avatar className="size-11">
              <AvatarFallback className="bg-brand font-semibold text-white">{[...listing.seller_name][0]}</AvatarFallback>
            </Avatar>
            <p className="min-w-0 flex-1 truncate text-sm">{listing.seller_name}</p>
            <p className="shrink-0 font-bold">{formatListingPrice(listing)}</p>
          </div>
          <Title listing={listing} className="mt-4 text-lg leading-snug" />
          <p className="mt-2 line-clamp-2 leading-relaxed text-muted-foreground">{listing.description}</p>
          {listing.tech_stack.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {listing.tech_stack.slice(0, 5).map((tech) => (
                <li key={tech} className="rounded-md bg-secondary px-2.5 py-1 text-sm text-secondary-foreground">{tech}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

/** How each type is listed on the home page, and how many of it. */
export const homeCards: Record<AssetType, { Cards: (props: Props) => Promise<React.ReactNode>; limit: number }> = {
  website: { Cards: Websites, limit: 4 },
  domain: { Cards: Domains, limit: 6 },
  mobile_app: { Cards: Apps, limit: 3 },
  hosting: { Cards: Hosting, limit: 3 },
  service: { Cards: Services, limit: 4 },
};
