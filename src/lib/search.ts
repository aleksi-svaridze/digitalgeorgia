import {
  ASSET_TYPES,
  WEBSITE_CATEGORIES,
  type AssetType,
  type WebsiteCategory,
} from "./constants";
import type { Dictionary } from "@/i18n/dictionaries/ka";
import type { Listing } from "./listings";

export const SORTS = ["newest", "cheapest", "priciest"] as const;
export type Sort = (typeof SORTS)[number];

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

  return {
    q: get("q"),
    // Categories exist only for websites.
    type: category ? "website" : ASSET_TYPES.find((item) => item === get("type")),
    category,
    maxPrice: maxPrice > 0 && Number.isFinite(maxPrice) ? maxPrice : undefined,
    sort: SORTS.find((item) => item === get("sort")) ?? "newest",
  };
}

/** Builds a catalogue path without the language, leaving out empty and default values. */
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

// "e-commerce" and "ecommerce" should find the same listings.
const normalize = (text: string) => text.toLowerCase().replaceAll("-", "");

/** Everything a listing can be found by, including the type and category names shown on the site. */
function searchText(listing: Listing, labels: Dictionary["labels"]) {
  const { asset_type, category, platform } = listing;
  return normalize(
    [
      listing.title,
      listing.description,
      // A buyer may search in a language other than the page's.
      ...Object.values(listing.translations ?? {}).flatMap(({ title, description }) => [title, description]),
      ...listing.tech_stack,
      labels.types[asset_type],
      labels.sections[asset_type],
      // The category's own id is English, so it works in every language.
      ...(category ? [category, labels.categories[category]] : []),
      ...(platform ? [labels.platforms[platform]] : []),
    ].join(" "),
  );
}

export function filterListings(listings: Listing[], filters: Filters, labels: Dictionary["labels"]) {
  const words = normalize(filters.q).split(/\s+/).filter(Boolean);
  const matches = listings.filter(
    (listing) =>
      (!filters.type || listing.asset_type === filters.type) &&
      (!filters.category || listing.category === filters.category) &&
      (!filters.maxPrice || priceInGel(listing) <= filters.maxPrice) &&
      (words.length === 0 || words.every((word) => searchText(listing, labels).includes(word))),
  );

  return matches.sort((a, b) => {
    if (filters.sort === "cheapest") return priceInGel(a) - priceInGel(b);
    if (filters.sort === "priciest") return priceInGel(b) - priceInGel(a);
    return b.created_at.localeCompare(a.created_at);
  });
}
