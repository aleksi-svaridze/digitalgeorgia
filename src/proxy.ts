import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isLocale, LOCALE_COOKIE, localePath, matchLocale } from "@/i18n/config";
import { getSupabaseEnv } from "@/lib/supabase/env";

/** Pages that send visitors without a session to the login page. */
const PROTECTED = ["/dashboard", "/messages", "/admin"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const [, locale, ...rest] = pathname.split("/");
  if (!isLocale(locale)) return redirectToLocale(request);

  // Refreshes an expiring session, following the @supabase/ssr guide.
  let response = NextResponse.next({ request });
  let cacheHeaders: Record<string, string> = {};
  const { url, key } = getSupabaseEnv();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        // Stops a CDN from caching a response that sets someone's session cookie.
        cacheHeaders = headers;
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  const { data } = await supabase.auth.getClaims();

  // shortcut: this only checks that a session exists, enough while the pages show demo data.
  // Pages that read real data must check the user themselves, and the database's RLS still decides.
  const path = `/${rest.join("/")}`;
  if (!data?.claims && PROTECTED.some((page) => path === page || path.startsWith(`${page}/`))) {
    const login = request.nextUrl.clone();
    login.pathname = localePath(locale, "/login");
    login.search = new URLSearchParams({ next: pathname }).toString();
    const redirect = NextResponse.redirect(login);
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    for (const [name, value] of Object.entries(cacheHeaders)) redirect.headers.set(name, value);
    return redirect;
  }
  return response;
}

/** Sends addresses without a language to the visitor's chosen or browser language. */
function redirectToLocale(request: NextRequest) {
  const chosen = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(chosen)
    ? chosen
    : matchLocale(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = localePath(locale, request.nextUrl.pathname);
  const response = NextResponse.redirect(url);
  response.headers.set("Vary", "Accept-Language, Cookie");
  return response;
}

export const config = {
  // Everything except Next.js internals, API routes and files such as favicon.ico.
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
