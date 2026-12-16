export const ASSET_TYPES = ["website", "mobile_app"] as const;
export type AssetType = (typeof ASSET_TYPES)[number];

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  website: "ვებსაიტი",
  mobile_app: "მობილური აპლიკაცია",
};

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

export const WEBSITE_CATEGORY_LABELS: Record<WebsiteCategory, string> = {
  ecommerce: "იკომერსი",
  blog: "ბლოგი",
  saas: "SaaS",
  corporate: "კორპორატიული",
  service: "სერვისი",
  portfolio: "პორტფოლიო",
  other: "სხვა",
};

export const APP_PLATFORMS = ["ios", "android", "both"] as const;

export const CURRENCIES = ["GEL", "USD"] as const;

// New listings start as "pending"; only an admin moves them to "approved" or "rejected".
export const LISTING_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "sold",
] as const;

export const USER_ROLES = ["user", "admin"] as const;
