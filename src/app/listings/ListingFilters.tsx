import Form from "next/form";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { WEBSITE_CATEGORIES, WEBSITE_CATEGORY_LABELS } from "@/lib/constants";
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

export function ListingFilters({ filters }: { filters: Filters }) {
  const { type, category } = filters;
  const link = (change: Partial<Filters>) =>
    listingsHref({ ...filters, type: undefined, category: undefined, ...change });

  return (
    <div className="grid gap-4">
      <nav aria-label="პროექტის ტიპი" className="flex flex-wrap gap-2">
        <FilterLink href={link({})} active={!type}>ყველა</FilterLink>
        <FilterLink href={link({ type: "website" })} active={type === "website"}>ვებსაიტები</FilterLink>
        <FilterLink href={link({ type: "mobile_app" })} active={type === "mobile_app"}>მობილური აპლიკაციები</FilterLink>
      </nav>

      {type === "website" && (
        <nav aria-label="საიტის კატეგორია" className="flex flex-wrap gap-2">
          {WEBSITE_CATEGORIES.map((item) => (
            <FilterLink
              key={item}
              href={link(item === category ? { type: "website" } : { category: item })}
              active={item === category}
            >
              {WEBSITE_CATEGORY_LABELS[item]}
            </FilterLink>
          ))}
        </nav>
      )}

      <Form
        action="/listings"
        scroll={false}
        className="grid items-end gap-4 rounded-xl bg-muted p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]"
      >
        {category ? (
          <input type="hidden" name="category" value={category} />
        ) : (
          type && <input type="hidden" name="type" value={type} />
        )}
        <div className="grid gap-2">
          <Label htmlFor="q">ძებნა</Label>
          <Input id="q" name="q" type="search" defaultValue={filters.q} placeholder="სახელი, აღწერა ან ტექნოლოგია" className="bg-background" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="maxPrice">ფასი ლარში, მაქსიმუმ</Label>
          <Input id="maxPrice" name="maxPrice" type="number" min="1" inputMode="numeric" defaultValue={filters.maxPrice} placeholder="10000" className="bg-background" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sort">დალაგება</Label>
          <Select name="sort" items={SORTS} defaultValue={filters.sort}>
            <SelectTrigger id="sort" className="w-full bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(SORTS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" className="h-11">გაფილტვრა</Button>
      </Form>
    </div>
  );
}
