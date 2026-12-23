import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";

/** A text field of a submitted form; files and missing fields count as empty. */
export const field = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
};

// next/root-params does not work in Server Actions, so forms send the language.
export const localeOf = (form: FormData) => {
  const value = field(form, "locale");
  return isLocale(value) ? value : DEFAULT_LOCALE;
};
