import { LOCALES } from "../i18n/config.ts";
import { isOwnImage, MAX_IMAGES } from "./images.ts";
import { APP_PLATFORMS, ASSET_TYPES, CURRENCIES, WEBSITE_CATEGORIES } from "./constants.ts";

// The largest whole number that fits numeric(12, 2).
const MAX_NUMBER = 9_999_999_999;

// The same rule as in the database: labels joined by dots, without a protocol, path or spaces.
const DOMAIN = /^[^\s/:@.]+(\.[^\s/:@.]+)+$/;

/**
 * Turns the listing form into columns of public.listings, or null if a value is not allowed.
 * Only seller-editable columns are read; status and *_verified never come from the form.
 */
export function parseListing(form: FormData, sellerId: string) {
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

  const date = (key: string) => {
    const value = text(key, 10, true);
    const time = Date.parse(`${value}T00:00:00Z`);
    // Date.parse turns 31 February into a day in March.
    return check(value, !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value);
  };

  const asset_type = choice("asset_type", ASSET_TYPES);
  const title = text("title", 120, true);
  // Each type has its own columns; the database refuses the others.
  const details = () => {
    switch (asset_type) {
      case "website":
        return {
          category: choice("category", WEBSITE_CATEGORIES),
          live_url: url("live_url", true),
          hosting: text("hosting", 120),
          monthly_traffic: number("monthly_traffic"),
          monthly_revenue: number("monthly_revenue"),
        };
      case "mobile_app":
        return {
          platform: choice("platform", APP_PLATFORMS),
          app_store_url: url("app_store_url"),
          play_store_url: url("play_store_url"),
          downloads: number("downloads"),
          monthly_revenue: number("monthly_revenue"),
        };
      case "domain":
        check(title, DOMAIN.test(title ?? ""));
        return { registrar: text("registrar", 120), expires_on: date("expires_on") };
      case "hosting":
        return { live_url: url("live_url", true) };
      case "service":
        return { live_url: url("live_url") };
    }
  };
  const image_paths = [...new Set(form.getAll("image_paths").map(String))];
  check(null, image_paths.length <= MAX_IMAGES && image_paths.every((path) => isOwnImage(path, sellerId)));

  // Every language is required. Georgian goes into the title and description columns.
  const translations = Object.fromEntries(
    LOCALES.filter((locale) => locale !== "ka").map((locale) => [
      locale,
      {
        ...(asset_type !== "domain" && { title: text(`title_${locale}`, 120, true) }),
        description: text(`description_${locale}`, 5000, true),
      },
    ]),
  );

  const row = {
    asset_type,
    title,
    description: text("description", 5000, true),
    translations,
    tech_stack: [...new Set((text("tech_stack", 500) ?? "").split(",").map((item) => item.trim()).filter(Boolean))],
    image_paths,
    price: number("price", true),
    currency: choice("currency", CURRENCIES),
    ...details(),
  };
  return valid ? row : null;
}
