import demo from "@/data/demo.json";
import type {
  AppPlatform,
  AssetType,
  Currency,
  ListingStatus,
  WebsiteCategory,
} from "./constants";

/** While true, the site says its listings are made up and asks search engines not to index it. */
export const IS_DEMO = true;

export type PreviewLayout =
  | "shop" | "blog" | "calendar" | "building" | "directory" | "gallery"
  | "quiz" | "invoice" | "trail" | "cards" | "word" | "recipe";

// Field names match the columns of public.listings, so the demo file can later
// be replaced by a Supabase query. "seller_name" and "preview" are demo-only.
export type Listing = {
  id: string;
  seller_name: string;
  asset_type: AssetType;
  status: ListingStatus;
  rejection_reason?: string;
  title: string;
  description: string;
  price: number;
  currency: Currency;
  tech_stack: string[];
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
  created_at: string;
  preview: {
    layout: PreviewLayout;
    background: string;
    accent: string;
    soft: string;
  };
};

export type Conversation = {
  id: string;
  listing_id: string;
  with_name: string;
  messages: { sender: "me" | "them"; body: string; time: string }[];
};

export const demoListings = demo.listings as Listing[];
export const demoConversations = demo.conversations as Conversation[];

/** Listings visitors may see; mirrors the public RLS policy. */
export const publicListings = demoListings.filter(
  ({ status }) => status === "approved" || status === "sold",
);

export const myListings = demoListings.filter(
  ({ seller_name }) => seller_name === "თქვენ (დემო)",
);

export const findListing = (id: string) =>
  demoListings.find((listing) => listing.id === id);
