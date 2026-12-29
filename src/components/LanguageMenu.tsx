"use client";

import { CheckIcon, GlobeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LOCALE_COOKIE, LOCALE_NAMES, LOCALES, localePath, type Locale } from "@/i18n/config";

/** Opens the same page, with the same filters, in another language. */
function switchLocale(locale: Locale) {
  const { pathname, search } = window.location;
  const path = `/${pathname.split("/").slice(2).join("/")}`;
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  // A full load also updates <html lang>.
  window.location.assign(localePath(locale, path) + search);
}

export function LanguageMenu({ locale, label }: { locale: Locale; label: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" className="px-2.5 uppercase" aria-label={`${label}: ${LOCALE_NAMES[locale]}`} />}
      >
        {/* The narrowest phones need its space for the buttons beside it. */}
        <GlobeIcon className="max-[400px]:hidden" />
        {locale}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {LOCALES.map((item) => (
          <DropdownMenuItem
            key={item}
            lang={item}
            aria-current={item === locale ? "true" : undefined}
            className="min-h-11 cursor-pointer px-3 text-base"
            onClick={() => switchLocale(item)}
          >
            {LOCALE_NAMES[item]}
            {item === locale && <CheckIcon className="ml-auto" aria-hidden />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
