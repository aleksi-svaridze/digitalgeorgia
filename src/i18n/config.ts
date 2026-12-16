export const LOCALES = ["ka", "en", "de", "ru"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "ka";
/** Remembers the language a visitor picked in the menu. */
export const LOCALE_COOKIE = "locale";

export const LOCALE_NAMES: Record<Locale, string> = {
  ka: "ქართული",
  en: "English",
  de: "Deutsch",
  ru: "Русский",
};

export const isLocale = (value: string | undefined): value is Locale =>
  LOCALES.some((locale) => locale === value);

/** "/listings" becomes "/de/listings". */
export const localePath = (locale: Locale, path: string) =>
  path === "/" ? `/${locale}` : `/${locale}${path}`;

/** Picks the best language for an Accept-Language header. */
export function matchLocale(header: string | null): Locale {
  if (!header) return DEFAULT_LOCALE;
  const preferred = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map((param) => param.trim()).find((param) => param.startsWith("q="));
      return { language: tag.split("-")[0], weight: q ? Number(q.slice(2)) || 0 : 1 };
    })
    .filter(({ weight }) => weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .map(({ language }) => language)
    .find(isLocale);
  // Visitors with none of our languages are most likely from abroad.
  return preferred ?? "en";
}
