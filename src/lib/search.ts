import {
  ASSET_TYPES,
  WEBSITE_CATEGORIES,
  type AssetType,
  type WebsiteCategory,
} from "./constants";
import type { Listing } from "./demo";

export const SORTS = {
  newest: "ჯერ ახალი",
  cheapest: "ჯერ იაფი",
  priciest: "ჯერ ძვირი",
} as const;
export type Sort = keyof typeof SORTS;

export type Filters = {
  q: string;
  type?: AssetType;
  category?: WebsiteCategory;
  maxPrice?: number;
  sort: Sort;
};

// Approximate rate, used only to compare prices listed in different currencies.
const GEL_PER_USD = 2.7;
const priceInGel = ({ price, currency }: Listing) =>
  currency === "USD" ? price * GEL_PER_USD : price;

type RawParams = Record<string, string | string[] | undefined>;

/** Reads filters from the URL and drops anything it does not recognise. */
export function parseFilters(params: RawParams): Filters {
  const get = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  };
  const category = WEBSITE_CATEGORIES.find((item) => item === get("category"));
  const maxPrice = Number(get("maxPrice"));
  const sort = get("sort");

  return {
    q: get("q"),
    // Categories exist only for websites.
    type: category ? "website" : ASSET_TYPES.find((item) => item === get("type")),
    category,
    maxPrice: maxPrice > 0 && Number.isFinite(maxPrice) ? maxPrice : undefined,
    sort: Object.hasOwn(SORTS, sort) ? (sort as Sort) : "newest",
  };
}

/** Builds a catalogue link, leaving out empty and default values. */
export function listingsHref(filters: Partial<Filters>) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  else if (filters.type) params.set("type", filters.type);
  if (filters.maxPrice) params.set("maxPrice", String(filters.maxPrice));
  if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
  const query = params.toString();
  return query ? `/listings?${query}` : "/listings";
}

export function filterListings(listings: Listing[], filters: Filters) {
  const query = filters.q.toLowerCase();
  const matches = listings.filter(
    (listing) =>
      (!filters.type || listing.asset_type === filters.type) &&
      (!filters.category || listing.category === filters.category) &&
      (!filters.maxPrice || priceInGel(listing) <= filters.maxPrice) &&
      (!query ||
        [listing.title, listing.description, ...listing.tech_stack]
          .join(" ")
          .toLowerCase()
          .includes(query)),
  );

  return matches.sort((a, b) => {
    if (filters.sort === "cheapest") return priceInGel(a) - priceInGel(b);
    if (filters.sort === "priciest") return priceInGel(b) - priceInGel(a);
    return b.created_at.localeCompare(a.created_at);
  });
}
