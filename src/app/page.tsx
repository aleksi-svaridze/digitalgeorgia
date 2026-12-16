import {
  BriefcaseIcon,
  BuildingIcon,
  CloudIcon,
  ImageIcon,
  LayoutGridIcon,
  NewspaperIcon,
  SearchIcon,
  ShoppingBagIcon,
  SmartphoneIcon,
  type LucideIcon,
} from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Container } from "@/components/Container";
import { ListingGrid } from "@/components/ListingGrid";
import { ListingPreview } from "@/components/ListingPreview";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  WEBSITE_CATEGORIES,
  WEBSITE_CATEGORY_LABELS,
  type WebsiteCategory,
} from "@/lib/constants";
import { findListing, publicListings } from "@/lib/demo";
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

const tiles = [
  ...WEBSITE_CATEGORIES.map((category) => ({
    label: WEBSITE_CATEGORY_LABELS[category],
    href: listingsHref({ category }),
    Icon: categoryIcons[category],
    count: publicListings.filter((listing) => listing.category === category).length,
  })),
  {
    label: "აპლიკაციები",
    href: listingsHref({ type: "mobile_app" }),
    Icon: SmartphoneIcon,
    count: publicListings.filter(({ asset_type }) => asset_type === "mobile_app").length,
  },
];

const steps = [
  { title: "დაამატეთ პროექტი", text: "აღწერეთ საიტი ან აპლიკაცია, მიუთითეთ ფასი და მაჩვენებლები." },
  { title: "გაიარეთ შემოწმება", text: "განცხადებას ადმინისტრატორი ნახავს და მხოლოდ ამის შემდეგ გამოქვეყნდება." },
  { title: "შეთანხმდით ჩატში", text: "მყიდველი პირდაპირ მოგწერთ. გადახდასა და გადაცემაზე თავად თანხმდებით." },
];

const heroListings = ["vazi", "javshani", "bilikebi"].flatMap((id) => findListing(id) ?? []);
const available = publicListings.filter(({ status }) => status === "approved");
const websites = available.filter(({ asset_type }) => asset_type === "website").slice(0, 6);
const apps = available.filter(({ asset_type }) => asset_type === "mobile_app").slice(0, 3);

function SectionHeading({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
      <Link href={href} className="py-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
        ყველას ნახვა
      </Link>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="overflow-hidden bg-primary text-primary-foreground">
        <Container className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
          <div>
            <h1 className="text-3xl leading-tight font-bold text-balance sm:text-4xl lg:text-5xl">
              იყიდეთ მზა საიტი ან აპლიკაცია
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/85">
              ქართველი დეველოპერების პროექტები ერთ სივრცეში. აირჩიეთ და პირდაპირ ავტორს მიწერეთ.
            </p>
            <Form action="/listings" className="mt-8 flex max-w-md gap-2 rounded-xl bg-white p-2">
              <Input
                name="q"
                type="search"
                aria-label="პროექტის ძებნა"
                placeholder="მაგ. მაღაზია, ბლოგი, React"
                className="border-transparent text-foreground"
              />
              <Button type="submit" className="h-11">
                <SearchIcon />
                ძებნა
              </Button>
            </Form>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {heroListings.map((listing, index) => (
              <Link
                key={listing.id}
                href={`/listings/${listing.id}`}
                className={cn(
                  "overflow-hidden rounded-xl outline-none transition-transform hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-white motion-reduce:transition-none",
                  index === 0 && "col-span-2",
                )}
              >
                <ListingPreview listing={listing} className={index === 0 ? "aspect-2/1" : undefined} />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-12 lg:py-16">
        <h2 className="text-2xl font-bold sm:text-3xl">რას ეძებთ?</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map(({ label, href, Icon, count }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex h-full flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-secondary p-4 text-secondary-foreground outline-none transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring"
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className="font-semibold">{label}</span>
                <span className="ml-auto text-sm">{count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      <Container className="pb-12 lg:pb-16">
        <SectionHeading title="ახალი ვებსაიტები" href={listingsHref({ type: "website" })} />
        <ListingGrid listings={websites} />
      </Container>

      <section className="bg-muted">
        <Container className="py-12 lg:py-16">
          <SectionHeading title="მობილური აპლიკაციები" href={listingsHref({ type: "mobile_app" })} />
          <ListingGrid listings={apps} />
        </Container>
      </section>

      <Container className="grid gap-10 py-12 lg:grid-cols-[1fr_2fr] lg:py-20">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">გაყიდეთ თქვენი პროექტი</h2>
          <Link href="/dashboard/listings/new" className={cn(buttonVariants({ size: "lg" }), "mt-6")}>
            განცხადების დამატება
          </Link>
        </div>
        <ol className="grid gap-8 sm:grid-cols-3">
          {steps.map(({ title, text }, index) => (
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
