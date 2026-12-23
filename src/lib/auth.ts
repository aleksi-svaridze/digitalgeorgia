import { io } from "next/cache";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** The signed-in user's id, or null. getClaims verifies the token instead of trusting the cookie. */
export const getUserId = cache(async () => {
  // Supabase compares the session's expiry with the clock, which is not allowed while prerendering.
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.sub ?? null;
});

/**
 * Keeps a "next" address only if it is a path on this site, so a crafted link
 * cannot send users elsewhere after login. Browsers drop tabs and newlines and
 * read "\" as "/", so "/\t/evil.com" or "/\evil.com" would leave the site.
 */
export function safeNext(value: string | null | undefined) {
  return value && /^\/(?![/\\])[^\s\\]*$/.test(value) ? value : undefined;
}
