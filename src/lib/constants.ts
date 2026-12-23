export const ASSET_TYPES = ["website", "mobile_app", "domain", "hosting", "service"] as const;
export type AssetType = (typeof ASSET_TYPES)[number];

/** Hosting and services have many customers, so unlike the other types they are never marked as sold. */
export const isOffer = (type: AssetType) => type === "hosting" || type === "service";

// SaaS is a kind of website, not a separate asset type.
export const WEBSITE_CATEGORIES = [
  "ecommerce",
  "blog",
  "saas",
  "corporate",
  "service",
  "portfolio",
  "other",
] as const;
export type WebsiteCategory = (typeof WEBSITE_CATEGORIES)[number];

export const APP_PLATFORMS = ["ios", "android", "both"] as const;
export type AppPlatform = (typeof APP_PLATFORMS)[number];

export const CURRENCIES = ["GEL", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

// New listings start as "pending"; only an admin moves them to "approved" or "rejected".
export const LISTING_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "sold",
] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const USER_ROLES = ["user", "admin"] as const;
