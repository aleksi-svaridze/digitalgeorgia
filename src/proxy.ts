import { NextResponse, type NextRequest } from "next/server";
import { isLocale, LOCALE_COOKIE, localePath, matchLocale } from "@/i18n/config";

/** Sends addresses without a language to the visitor's chosen or browser language. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLocale(pathname.split("/")[1])) return;

  const chosen = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(chosen)
    ? chosen
    : matchLocale(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = localePath(locale, pathname);
  const response = NextResponse.redirect(url);
  response.headers.set("Vary", "Accept-Language, Cookie");
  return response;
}

export const config = {
  // Everything except Next.js internals, API routes and files such as favicon.ico.
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
