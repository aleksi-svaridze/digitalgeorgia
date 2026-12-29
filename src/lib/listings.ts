import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "@/i18n/config";
import type { AppPlatform, AssetType, Currency, ListingStatus, WebsiteCategory } from "@/lib/constants";
import { toListing } from "@/lib/my-listings";
import { getSupabaseEnv } from "@/lib/supabase/env";

/** Listing texts in the languages other than Georgian. A domain has no title here: it is the same in every language. */
export type Translations = Partial<Record<Exclude<Locale, "ka">, { title?: string; description: string }>>;

// Field names match the columns of public.listings; "seller_name" comes from the seller's profile.
export type Listing = {
  id: string;
  seller_name: string;
  asset_type: AssetType;
  status: ListingStatus;
  rejection_reason?: string;
  /** Georgian, or the only text of a listing without translations. */
  title: string;
  description: string;
  translations?: Translations;
  price: number;
  currency: Currency;
  tech_stack: string[];
  /** Paths inside the listing-images bucket; the first one is the cover. */
  image_paths: string[];
  monthly_revenue?: number;
  monthly_revenue_verified?: boolean;
  category?: WebsiteCategory;
  live_url?: string;
  hosting?: string;
  monthly_traffic?: number;
  monthly_traffic_verified?: boolean;
  platform?: AppPlatform;
  app_store_url?: string;
  play_store_url?: string;
  downloads?: number;
  downloads_verified?: boolean;
  registrar?: string;
  /** A date without a time, such as "2027-05-31". */
  expires_on?: string;
  created_at: string;
};

/** Every change of a listing must call updateTag with this, so unpublished listings disappear at once. */
export const LISTINGS_TAG = "listings";

// Named one by one, so columns such as rejection_reason and proof_image_paths stay out of public pages.
const COLUMNS =
  "id, asset_type, status, title, description, translations, price, currency, tech_stack, image_paths, monthly_revenue, monthly_revenue_verified, " +
  "category, live_url, hosting, monthly_traffic, monthly_traffic_verified, " +
  "platform, app_store_url, play_store_url, downloads, downloads_verified, registrar, expires_on, created_at, " +
  "seller:profiles!listings_seller_id_fkey(name)";

type Row = Omit<Listing, "seller_name"> & { seller: { name: string } };

/** Reads as an anonymous visitor: the result is cached for everyone, so it must not depend on who asks. */
function publicListings() {
  const { url, key } = getSupabaseEnv();
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    .from("listings")
    .select(COLUMNS)
    .in("status", ["approved", "sold"]);
}

const toPublic = (row: Row): Listing => {
  const { seller, ...listing } = toListing<Row>(row);
  return { ...listing, seller_name: seller.name };
};

/** Published and sold listings, newest first. */
export async function getPublicListings() {
  "use cache";
  cacheTag(LISTINGS_TAG);
  cacheLife("minutes");
  // shortcut: search and filters run over these 500 in memory; move them into the query when there are more.
  const { data, error } = await publicListings().order("created_at", { ascending: false }).limit(500).overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`Loading the catalogue failed: ${error.message}`);
  return data.map(toPublic);
}

/** One published or sold listing, or null. */
export async function getPublicListing(id: string) {
  "use cache";
  cacheTag(LISTINGS_TAG);
  cacheLife("minutes");
  const { data, error } = await publicListings().eq("id", id).maybeSingle().overrideTypes<Row, { merge: false }>();
  // The address held something that is not a uuid.
  if (error?.code === "22P02") return null;
  if (error) throw new Error(`Loading a listing failed: ${error.message}`);
  return data && toPublic(data);
}

/** For generateStaticParams, which may not return an empty list; the placeholder is a 404 page. */
export async function getPublicListingParams() {
  const listings = await getPublicListings();
  return listings.length > 0 ? listings.map(({ id }) => ({ id })) : [{ id: "none" }];
}
