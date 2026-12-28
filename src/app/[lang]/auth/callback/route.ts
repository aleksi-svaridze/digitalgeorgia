import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale, localePath } from "@/i18n/config";
import { RESET_PATH, safeNext } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/** Google, the confirmation email and the password reset email return here with a one-time code that becomes the session. */
export async function GET(request: NextRequest, { params }: RouteContext<"/[lang]/auth/callback">) {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next ?? localePath(locale, "/dashboard"), origin));
    }
  }
  if (next === localePath(locale, RESET_PATH)) {
    return NextResponse.redirect(new URL(`${localePath(locale, "/forgot-password")}?error=expired`, origin));
  }
  // A cancelled Google login, an expired link, or a link opened in another browser.
  // In the last case the email is already confirmed, so logging in with the password works.
  return NextResponse.redirect(new URL(`${localePath(locale, "/login")}?error=link`, origin));
}
