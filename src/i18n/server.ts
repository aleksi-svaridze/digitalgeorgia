import type { Metadata } from "next";
import { lang } from "next/root-params";
import type { Currency } from "@/lib/constants";
import type { Listing, Translations } from "@/lib/listings";
import { DEFAULT_LOCALE, isLocale, LOCALES, localePath, type Locale } from "./config";
import { de } from "./dictionaries/de";
import { en } from "./dictionaries/en";
import { ka, type Dictionary } from "./dictionaries/ka";
import { ru } from "./dictionaries/ru";

const dictionaries: Record<Locale, Dictionary> = { ka, en, de, ru };

const INTL_LOCALES: Record<Locale, string> = { ka: "ka-GE", en: "en-US", de: "de-DE", ru: "ru-RU" };

const CURRENCY_SYMBOLS: Record<Currency, string> = { GEL: "₾", USD: "$" };

/** Texts, links and formatters for the current page's language. Server Components only. */
export async function getI18n() {
  const value = await lang();
  const locale = isLocale(value) ? value : DEFAULT_LOCALE;
  const intl = INTL_LOCALES[locale];
  const t = dictionaries[locale];
  const number = { maximumFractionDigits: 0, useGrouping: "always" } as const;
  const formatPrice = (amount: number, currency: Currency) =>
    new Intl.NumberFormat(intl, { ...number, style: "currency", currency, currencyDisplay: "narrowSymbol" })
      .formatToParts(amount)
      // Intl writes the lari as "GEL" or "ლ" in some languages.
      .map(({ type, value }) => (type === "currency" ? CURRENCY_SYMBOLS[currency] : value))
      .join("");

  return {
    locale,
    t,
    formatPrice,
    /** The listing with its title and description in the page's language. */
    localize: <T extends { title: string; translations?: Translations }>(listing: T): T => ({
      ...listing,
      ...(locale !== "ka" && listing.translations?.[locale]),
    }),
    /** Hosting is priced per month, services from a starting price, the rest once. */
    formatListingPrice: ({ asset_type, price, currency }: Pick<Listing, "asset_type" | "price" | "currency">) => {
      const amount = formatPrice(price, currency);
      if (asset_type === "hosting") return t.labels.monthlyFrom.replace("{price}", () => amount);
      if (asset_type === "service") return t.labels.from.replace("{price}", () => amount);
      return amount;
    },
    href: (path: string) => localePath(locale, path),
    formatNumber: (amount: number) => new Intl.NumberFormat(intl, number).format(amount),
    formatTime: (isoDate: string) =>
      new Intl.DateTimeFormat(intl, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tbilisi" }).format(new Date(isoDate)),
    formatDate: (isoDate: string) =>
      new Intl.DateTimeFormat(intl, { dateStyle: "long", timeZone: "UTC" }).format(new Date(isoDate)),
  };
}

export type I18n = Awaited<ReturnType<typeof getI18n>>;

/** Title plus links that tell search engines about the other languages. */
export function pageMetadata({ href }: I18n, path: string, title?: string): Metadata {
  return {
    // An explicit undefined would hide the default title from the layout.
    ...(title && { title }),
    alternates: {
      canonical: href(path),
      languages: {
        ...Object.fromEntries(LOCALES.map((locale) => [locale, localePath(locale, path)])),
        "x-default": path,
      },
    },
  };
}
