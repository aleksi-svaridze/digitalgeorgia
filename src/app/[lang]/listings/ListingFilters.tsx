import { ChevronDownIcon, SearchIcon } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Fragment } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getI18n } from "@/i18n/server";
import { ASSET_TYPES, WEBSITE_CATEGORIES } from "@/lib/constants";
import { listingsHref, SORTS, type Filters } from "@/lib/search";
import { cn } from "@/lib/utils";

type CategoryLinkProps = { href: string; active: boolean; className?: string; children: React.ReactNode };

function CategoryLink({ href, active, className, children }: CategoryLinkProps) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset aria-[current]:bg-secondary aria-[current]:text-secondary-foreground",
        // On phones the row scrolls sideways; the chosen link must stay in view.
        active && "max-lg:order-first",
        className,
      )}
    >
      {children}
    </Link>
  );
}

const ROW = "flex gap-1 max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 max-lg:[scrollbar-width:none] lg:flex-col";

/** The sections beside the results, with the website categories under "Websites"; on phones, rows that scroll sideways. */
export async function CategoryNav({ filters }: { filters: Filters }) {
  const { t, href } = await getI18n();
  const { type, category } = filters;
  const link = (change: Partial<Filters>) =>
    href(listingsHref({ ...filters, type: undefined, category: undefined, ...change }));
  const categories = type === "website" && WEBSITE_CATEGORIES.map((item) => (
    <CategoryLink key={item} href={link(item === category ? { type: "website" } : { category: item })} active={item === category}>
      {t.labels.categories[item]}
    </CategoryLink>
  ));

  return (
    <div className="grid min-w-0 gap-1 max-lg:border-b max-lg:pb-2 lg:sticky lg:top-24 lg:self-start">
      <nav aria-label={t.catalogue.typeFilter} className={ROW}>
        <CategoryLink href={link({})} active={!type}>{t.catalogue.all}</CategoryLink>
        {ASSET_TYPES.map((item) => (
          <Fragment key={item}>
            <CategoryLink href={link({ type: item })} active={type === item}>{t.labels.sections[item]}</CategoryLink>
            {item === "website" && categories && (
              <div role="group" aria-label={t.catalogue.categoryFilter} className="ml-3 hidden flex-col gap-1 border-l pl-2 lg:flex">
                {categories}
              </div>
            )}
          </Fragment>
        ))}
      </nav>
      {categories && <nav aria-label={t.catalogue.categoryFilter} className={cn(ROW, "lg:hidden")}>{categories}</nav>}
    </div>
  );
}

export async function ListingFilters({ filters }: { filters: Filters }) {
  const { t, href, formatPrice } = await getI18n();
  const { type, category, maxPrice, sort } = filters;
  // Phones hide these two fields, so the button that opens them says what is set.
  const moreInUse = [
    maxPrice && `≤ ${formatPrice(maxPrice, "GEL")}`,
    sort !== "newest" && t.labels.sorts[sort],
  ].filter(Boolean);

  return (
    <Form
      action={href("/listings")}
      scroll={false}
      // A wrong price in a closed panel would block the search without a message. parseFilters drops it.
      noValidate
      className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2 gap-y-1 rounded-xl bg-muted p-3 sm:grid-cols-2 sm:gap-4 sm:p-4 lg:grid-cols-[minmax(0,1fr)_11rem_9rem_auto]"
    >
      {category ? (
        <input type="hidden" name="category" value={category} />
      ) : (
        type && <input type="hidden" name="type" value={type} />
      )}
      <div className="grid gap-2">
        <Label htmlFor="q" className="max-sm:sr-only">{t.catalogue.search}</Label>
        <Input id="q" name="q" type="search" defaultValue={filters.q} placeholder={t.catalogue.searchPlaceholder} className="bg-background" />
      </div>
      <Button type="submit" size="icon" aria-label={t.catalogue.search} className="sm:hidden">
        <SearchIcon />
      </Button>
      {/* It can be opened before React loads, which React would report as a mismatch. */}
      <details suppressHydrationWarning className="group peer col-span-2 sm:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-1 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span className="flex-1">
            {t.catalogue.more}
            {moreInUse.length > 0 && (
              <span className="block pb-1 font-normal text-muted-foreground">{moreInUse.join(", ")}</span>
            )}
          </span>
          <ChevronDownIcon className="size-4 shrink-0 group-open:rotate-180" aria-hidden />
        </summary>
      </details>
      <div className="col-span-2 gap-4 pb-1 max-sm:hidden max-sm:peer-open:grid sm:contents">
        <div className="grid gap-2">
          <Label htmlFor="maxPrice">{t.catalogue.maxPrice}</Label>
          <Input id="maxPrice" name="maxPrice" type="number" min="1" inputMode="numeric" defaultValue={maxPrice} placeholder="10000" className="bg-background" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sort">{t.catalogue.sort}</Label>
          <Select name="sort" items={t.labels.sorts} defaultValue={sort}>
            <SelectTrigger id="sort" className="w-full bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((item) => (
                <SelectItem key={item} value={item}>{t.labels.sorts[item]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" className="h-11">{t.catalogue.apply}</Button>
      </div>
    </Form>
  );
}
