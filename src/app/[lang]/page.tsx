import {
  BriefcaseIcon,
  BuildingIcon,
  CloudIcon,
  ImageIcon,
  LayoutGridIcon,
  NewspaperIcon,
  SearchIcon,
  ShoppingBagIcon,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { assetIcons } from "@/components/assetIcons";
import { Container } from "@/components/Container";
import { ListingGrid } from "@/components/ListingGrid";
import { ListingPreview } from "@/components/ListingPreview";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getI18n, pageMetadata } from "@/i18n/server";
import { ASSET_TYPES, WEBSITE_CATEGORIES, type WebsiteCategory } from "@/lib/constants";
import { getPublicListings } from "@/lib/listings";
import { listingsHref } from "@/lib/search";
import { cn } from "@/lib/utils";

const categoryIcons: Record<WebsiteCategory, LucideIcon> = {
  ecommerce: ShoppingBagIcon,
  blog: NewspaperIcon,
  saas: CloudIcon,
  corporate: BuildingIcon,
  service: BriefcaseIcon,
  portfolio: ImageIcon,
  other: LayoutGridIcon,
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getI18n(), "/");
}

function SectionHeading({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
      <Link href={href} className="py-2 text-sm font-medium text-primary max-lg:py-3 underline-offset-4 hover:underline">
        {link}
      </Link>
    </div>
  );
}

export default async function HomePage() {
  const { t, href } = await getI18n();
  const publicListings = await getPublicListings();

  const available = publicListings.filter(({ status }) => status === "approved");
  const heroListings = available.slice(0, 3);
  const websites = available.filter(({ asset_type }) => asset_type === "website").slice(0, 6);
  const apps = available.filter(({ asset_type }) => asset_type === "mobile_app").slice(0, 3);

  const websitesHref = href(listingsHref({ type: "website" }));
  const appsHref = href(listingsHref({ type: "mobile_app" }));
  const tiles = [
    ...WEBSITE_CATEGORIES.map((category) => ({
      label: t.labels.categories[category],
      href: href(listingsHref({ category })),
      Icon: categoryIcons[category],
      count: publicListings.filter((listing) => listing.category === category).length,
    })),
    ...ASSET_TYPES.filter((type) => type !== "website").map((type) => ({
      label: t.labels.sections[type],
      href: href(listingsHref({ type })),
      Icon: assetIcons[type],
      count: publicListings.filter((listing) => listing.asset_type === type).length,
    })),
  ];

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
                <ListingPreview listing={listing} label={t.labels.preview} className={index === 0 ? "aspect-2/1" : undefined} />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-12 lg:py-16">
        <h2 className="text-2xl font-bold sm:text-3xl">{t.home.categories}</h2>
        <ul className="mt-6 grid gap-3 min-[360px]:grid-cols-2 lg:grid-cols-4">
          {tiles.map(({ label, href: tileHref, Icon, count }) => (
            <li key={tileHref}>
              <Link
                href={tileHref}
                className="grid h-full grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 rounded-xl bg-secondary p-4 max-sm:content-start max-sm:px-3 text-secondary-foreground sm:grid-cols-[auto_1fr_auto] outline-none transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring"
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className="font-semibold max-sm:order-last max-sm:col-span-2">{label}</span>
                <span className="text-right text-sm">{count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      {websites.length > 0 && (
        <Container className="pb-12 lg:pb-16">
          <SectionHeading title={t.home.newWebsites} href={websitesHref} link={t.home.viewAll} />
          <ListingGrid listings={websites} />
        </Container>
      )}

      {apps.length > 0 && (
        <section className="bg-muted">
          <Container className="py-12 lg:py-16">
            <SectionHeading title={t.labels.sections.mobile_app} href={appsHref} link={t.home.viewAll} />
            <ListingGrid listings={apps} />
          </Container>
        </section>
      )}

      <Container className="grid gap-10 py-12 lg:grid-cols-[1fr_2fr] lg:py-20">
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
