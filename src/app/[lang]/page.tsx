import { PlusIcon, SearchIcon } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { assetIcons } from "@/components/assetIcons";
import { Container } from "@/components/Container";
import { homeCards } from "@/components/HomeCards";
import { ListingPreview } from "@/components/ListingPreview";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getI18n, pageMetadata } from "@/i18n/server";
import { WEBSITE_CATEGORIES, type AssetType } from "@/lib/constants";
import { getPublicListings, type Listing } from "@/lib/listings";
import { listingsHref } from "@/lib/search";
import { cn } from "@/lib/utils";

const SECTIONS: AssetType[] = ["website", "domain", "mobile_app", "hosting", "service"];

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getI18n(), "/");
}

/** One type of listing with its own kind of cards, or an invitation to add the first one. */
async function Section({ type, listings, className }: { type: AssetType; listings: Listing[]; className?: string }) {
  const { t, href } = await getI18n();
  const { Cards, limit } = homeCards[type];
  const Icon = assetIcons[type];
  const categories =
    type === "website"
      ? WEBSITE_CATEGORIES.map((category) => ({ category, count: listings.filter((listing) => listing.category === category).length })).filter(({ count }) => count > 0)
      : [];

  return (
    <section aria-labelledby={`home-${type}`} className={className}>
      <Container className="py-12 lg:py-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <h2 id={`home-${type}`} className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
            <Icon className="size-7 shrink-0 text-primary" aria-hidden />
            {t.labels.sections[type]}
          </h2>
          {listings.length > 0 && (
            <Link href={href(listingsHref({ type }))} className="py-2 text-sm font-medium text-primary underline-offset-4 hover:underline max-lg:py-3">
              {t.home.viewAll} ({listings.length})<span className="sr-only">: {t.labels.sections[type]}</span>
            </Link>
          )}
        </div>
        {categories.length > 1 && (
          <ul className="mb-6 flex flex-wrap gap-2">
            {categories.map(({ category, count }) => (
              <li key={category}>
                <Link href={href(listingsHref({ category }))} className={buttonVariants({ variant: "secondary" })}>
                  {t.labels.categories[category]} <span className="font-normal tabular-nums">{count}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {listings.length > 0 ? (
          <Cards listings={listings.slice(0, limit)} />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-input p-5">
            <p className="text-muted-foreground">{t.catalogue.none}</p>
            <Link href={href("/dashboard/listings/new")} className={buttonVariants({ variant: "outline" })}>
              <PlusIcon />
              {t.header.addLong}
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}

export default async function HomePage() {
  const { t, href, localize } = await getI18n();
  const publicListings = (await getPublicListings()).map(localize);

  const available = publicListings.filter(({ status }) => status === "approved");
  const heroListings = available.slice(0, 3);

  return (
    <>
      <section className="overflow-hidden bg-brand text-white">
        <Container className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
          <div>
            <h1 className="text-3xl leading-tight font-bold text-balance sm:text-4xl lg:text-5xl">
              {t.home.title}
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/85">
              {t.home.intro}
            </p>
            <Form action={href("/listings")} className="mt-8 flex max-w-md gap-2 rounded-xl bg-background p-2">
              <Input
                name="q"
                type="search"
                aria-label={t.home.searchLabel}
                placeholder={t.home.searchPlaceholder}
                className="border-transparent text-foreground"
              />
              <Button type="submit" className="h-11">
                <SearchIcon />
                <span className="max-sm:sr-only">{t.home.search}</span>
              </Button>
            </Form>
            {/* The header shows its Sell button from this width up. */}
            <Link
              href={href("/dashboard/listings/new")}
              className="mt-3 inline-flex min-h-11 items-center font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-white sm:hidden"
            >
              {t.home.sellTitle}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {heroListings.map((listing, index) => (
              <Link
                key={listing.id}
                href={href(`/listings/${listing.id}`)}
                className={cn(
                  "overflow-hidden rounded-xl outline-none transition-transform hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-white motion-reduce:transition-none",
                  index === 0 && "col-span-2",
                )}
              >
                <ListingPreview listing={listing} label={t.labels.preview} eager className={index === 0 ? "aspect-2/1" : undefined} />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {SECTIONS.map((type, index) => (
        <Section
          key={type}
          type={type}
          listings={available.filter(({ asset_type }) => asset_type === type)}
          className={index % 2 === 1 ? "bg-muted" : undefined}
        />
      ))}

      <Container className="grid gap-10 border-t py-12 lg:grid-cols-[1fr_2fr] lg:py-20">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">{t.home.sellTitle}</h2>
          <Link href={href("/dashboard/listings/new")} className={cn(buttonVariants({ size: "lg" }), "mt-6")}>
            {t.header.addLong}
          </Link>
        </div>
        <ol className="grid gap-8 sm:grid-cols-3">
          {t.home.steps.map(({ title, text }, index) => (
            <li key={title}>
              <span className="flex size-10 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">
                {index + 1}
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
