import { SearchIcon } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { ListingRow } from "@/components/ListingRow";
import { parseStatus, StatusTabs } from "@/components/StatusTabs";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getI18n, pageMetadata } from "@/i18n/server";
import { ASSET_TYPES } from "@/lib/constants";
import { getAllListings, requireAdmin, type AdminFilters } from "@/lib/review";

type Props = PageProps<"/[lang]/admin/listings">;

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/admin/listings", i18n.t.account.allListings);
}

/** The page's address with these filters; a changed filter starts again from the first page. */
function listHref({ q, type, status, page }: Partial<AdminFilters>) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (type) params.set("type", type);
  if (status) params.set("status", status);
  if (page && page > 1) params.set("page", String(page));
  return params.size > 0 ? `/admin/listings?${params}` : "/admin/listings";
}

async function AllListings({ searchParams }: Pick<Props, "searchParams">) {
  await requireAdmin();
  const { t, href, localize, formatDate } = await getI18n();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const type = ASSET_TYPES.find((item) => item === params.type);
  const status = parseStatus(params.status);
  const { listings, counts, page, pages } = await getAllListings({ q, type, status, page: Math.max(1, Math.trunc(Number(params.page)) || 1) });

  return (
    <>
      <Form action={href("/admin/listings")} className="mt-4 flex max-w-xl gap-2">
        {type && <input type="hidden" name="type" value={type} />}
        {status && <input type="hidden" name="status" value={status} />}
        {/* The key empties the field when the search is cleared through a link. */}
        <Input key={q} name="q" type="search" defaultValue={q} maxLength={100} aria-label={t.catalogue.search} placeholder={t.admin.searchPlaceholder} />
        <Button type="submit" variant="outline">
          <SearchIcon />
          <span className="max-sm:sr-only">{t.catalogue.search}</span>
        </Button>
      </Form>
      <nav aria-label={t.catalogue.typeFilter} className="mt-4 flex flex-wrap gap-2">
        {[undefined, ...ASSET_TYPES].map((item) => (
          <Link
            key={item ?? "all"}
            href={href(listHref({ q, status, type: item }))}
            aria-current={item === type ? "true" : undefined}
            className={buttonVariants({ variant: item === type ? "secondary" : "outline" })}
          >
            {item ? t.labels.sections[item] : t.catalogue.all}
          </Link>
        ))}
      </nav>
      <StatusTabs link={(item) => listHref({ q, type, status: item })} counts={counts} active={status} />
      {listings.length === 0 && <p className="py-10 text-muted-foreground">{q ? t.catalogue.emptyTitle : t.catalogue.none}</p>}
      <ul className="divide-y">
        {listings.map((listing) => (
          <ListingRow key={listing.id} listing={localize(listing)} details={[listing.seller.name, formatDate(listing.created_at)]} />
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label={t.admin.pages} className="mt-4 flex items-center justify-between gap-4 border-t pt-4">
          {page > 1 ? (
            <Link href={href(listHref({ q, type, status, page: page - 1 }))} className={buttonVariants({ variant: "outline" })}>{t.admin.previous}</Link>
          ) : <span />}
          <span className="text-sm text-muted-foreground tabular-nums">{page} / {pages}</span>
          {page < pages ? (
            <Link href={href(listHref({ q, type, status, page: page + 1 }))} className={buttonVariants({ variant: "outline" })}>{t.admin.next}</Link>
          ) : <span />}
        </nav>
      )}
    </>
  );
}

export default async function AllListingsPage({ searchParams }: Props) {
  const { t } = await getI18n();
  return (
    <>
      <h1 className="text-2xl font-bold">{t.account.allListings}</h1>
      <Suspense fallback={<p className="mt-6 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <AllListings searchParams={searchParams} />
      </Suspense>
    </>
  );
}
