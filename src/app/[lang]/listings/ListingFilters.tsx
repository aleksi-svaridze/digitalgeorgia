import Form from "next/form";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getI18n } from "@/i18n/server";
import { WEBSITE_CATEGORIES } from "@/lib/constants";
import { listingsHref, SORTS, type Filters } from "@/lib/search";
import { cn } from "@/lib/utils";

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(buttonVariants({ variant: active ? "default" : "outline" }))}
    >
      {children}
    </Link>
  );
}

export async function ListingFilters({ filters }: { filters: Filters }) {
  const { t, href } = await getI18n();
  const { type, category } = filters;
  const link = (change: Partial<Filters>) =>
    href(listingsHref({ ...filters, type: undefined, category: undefined, ...change }));

  return (
    <div className="grid gap-4">
      <nav aria-label={t.catalogue.typeFilter} className="flex flex-wrap gap-2">
        <FilterLink href={link({})} active={!type}>{t.catalogue.all}</FilterLink>
        <FilterLink href={link({ type: "website" })} active={type === "website"}>{t.labels.websites}</FilterLink>
        <FilterLink href={link({ type: "mobile_app" })} active={type === "mobile_app"}>{t.labels.apps}</FilterLink>
      </nav>

      {type === "website" && (
        <nav aria-label={t.catalogue.categoryFilter} className="flex flex-wrap gap-2">
          {WEBSITE_CATEGORIES.map((item) => (
            <FilterLink
              key={item}
              href={link(item === category ? { type: "website" } : { category: item })}
              active={item === category}
            >
              {t.labels.categories[item]}
            </FilterLink>
          ))}
        </nav>
      )}

      <Form
        action={href("/listings")}
        scroll={false}
        className="grid items-end gap-4 rounded-xl bg-muted p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]"
      >
        {category ? (
          <input type="hidden" name="category" value={category} />
        ) : (
          type && <input type="hidden" name="type" value={type} />
        )}
        <div className="grid gap-2">
          <Label htmlFor="q">{t.catalogue.search}</Label>
          <Input id="q" name="q" type="search" defaultValue={filters.q} placeholder={t.catalogue.searchPlaceholder} className="bg-background" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="maxPrice">{t.catalogue.maxPrice}</Label>
          <Input id="maxPrice" name="maxPrice" type="number" min="1" inputMode="numeric" defaultValue={filters.maxPrice} placeholder="10000" className="bg-background" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sort">{t.catalogue.sort}</Label>
          <Select name="sort" items={t.labels.sorts} defaultValue={filters.sort}>
            <SelectTrigger id="sort" className="w-full bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((sort) => (
                <SelectItem key={sort} value={sort}>{t.labels.sorts[sort]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" className="h-11">{t.catalogue.apply}</Button>
      </Form>
    </div>
  );
}
