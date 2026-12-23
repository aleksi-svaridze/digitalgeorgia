import { APP_PLATFORMS, ASSET_TYPES, CURRENCIES, WEBSITE_CATEGORIES } from "./constants.ts";

// The largest whole number that fits numeric(12, 2).
const MAX_NUMBER = 9_999_999_999;

/**
 * Turns the listing form into columns of public.listings, or null if a value is not allowed.
 * Only seller-editable columns are read; status and *_verified never come from the form.
 */
export function parseListing(form: FormData) {
  let valid = true;
  const check = <T>(value: T, ok: boolean) => {
    valid &&= ok;
    return value;
  };

  const text = (key: string, max: number, required = false) => {
    const raw = form.get(key);
    // Browsers send line breaks as CRLF, which would count twice against the limit.
    const value = typeof raw === "string" ? raw.replaceAll("\r\n", "\n").trim() : "";
    return check(value || null, value.length <= max && (!required || value !== ""));
  };
  const url = (key: string, required = false) => {
    const value = text(key, 2000, required);
    return check(value, value === null || (/^https?:\/\//i.test(value) && URL.canParse(value)));
  };
  const number = (key: string, required = false) => {
    const value = text(key, 20, required);
    const amount = value === null ? null : Number(value);
    return check(amount, amount === null || (Number.isInteger(amount) && amount >= 0 && amount <= MAX_NUMBER));
  };
  const choice = <T extends string>(key: string, options: readonly T[]) => {
    const value = options.find((option) => option === form.get(key));
    return check(value, value !== undefined);
  };

  const asset_type = choice("asset_type", ASSET_TYPES);
  const row = {
    asset_type,
    title: text("title", 120, true),
    description: text("description", 5000, true),
    tech_stack: [...new Set((text("tech_stack", 500) ?? "").split(",").map((item) => item.trim()).filter(Boolean))],
    price: number("price", true),
    currency: choice("currency", CURRENCIES),
    monthly_revenue: number("monthly_revenue"),
    ...(asset_type === "website"
      ? {
          category: choice("category", WEBSITE_CATEGORIES),
          live_url: url("live_url", true),
          hosting: text("hosting", 120),
          monthly_traffic: number("monthly_traffic"),
        }
      : {
          platform: choice("platform", APP_PLATFORMS),
          app_store_url: url("app_store_url"),
          play_store_url: url("play_store_url"),
          downloads: number("downloads"),
        }),
  };
  return valid ? row : null;
}
