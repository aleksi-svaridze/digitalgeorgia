import de from "@/data/demo.de.json";
import en from "@/data/demo.en.json";
import demo from "@/data/demo.json";
import ru from "@/data/demo.ru.json";
import type { Locale } from "@/i18n/config";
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

const listings = demo.listings as Listing[];
const conversations = demo.conversations as Conversation[];

type Translation = {
  listings: Record<string, Partial<Listing>>;
  people: Record<string, string>;
  times: Record<string, string>;
  messages: Record<string, string[]>;
};

// demo.json is in Georgian; these files replace its texts for the other languages.
const translations: Record<Exclude<Locale, "ka">, Translation> = { en, de, ru };

// Same condition as the public RLS policy.
const isPublic = ({ status }: Listing) => status === "approved" || status === "sold";
const isMine = ({ seller_name }: Listing) => seller_name === "თქვენ (დემო)";

export const publicListingIds = listings.filter(isPublic).map(({ id }) => id);
export const myListingIds = listings.filter(isMine).map(({ id }) => id);
export const conversationIds = conversations.map(({ id }) => id);

export function getDemo(locale: Locale) {
  const translation = locale === "ka" ? undefined : translations[locale];
  const person = (name: string) => translation?.people[name] ?? name;
  const localize = (listing: Listing): Listing => ({
    ...listing,
    seller_name: person(listing.seller_name),
    ...translation?.listings[listing.id],
  });

  return {
    publicListings: listings.filter(isPublic).map(localize),
    myListings: listings.filter(isMine).map(localize),
    pendingListings: listings.filter(({ status }) => status === "pending").map(localize),
    conversations: conversations.map((conversation) => ({
      ...conversation,
      with_name: person(conversation.with_name),
      messages: conversation.messages.map((message, index) => ({
        ...message,
        time: translation?.times[message.time] ?? message.time,
        body: translation?.messages[conversation.id][index] ?? message.body,
      })),
    })),
  };
}
