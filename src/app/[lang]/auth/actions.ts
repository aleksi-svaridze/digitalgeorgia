"use server";

import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, localePath } from "@/i18n/config";
import { safeNext } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type AuthError = "invalid" | "unconfirmed" | "weak" | "email" | "rate" | "failed";
export type AuthState = { error?: AuthError; sent?: boolean; name?: string; email?: string };

const MIN_PASSWORD = 8;

const field = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
};

// next/root-params does not work in Server Actions, so forms send the language.
const localeOf = (form: FormData) => {
  const value = field(form, "locale");
  return isLocale(value) ? value : DEFAULT_LOCALE;
};

/**
 * Where Supabase sends the browser back after Google or the confirmation email.
 * Built from SITE_URL, never from request headers, so a forged Host cannot send the one-time code elsewhere.
 */
function callbackUrl(form: FormData, next?: string) {
  const site = process.env.SITE_URL;
  if (!site) throw new Error("SITE_URL is missing; see .env.example");
  const url = new URL(localePath(localeOf(form), "/auth/callback"), site);
  if (next) url.searchParams.set("next", next);
  return url.toString();
}

function errorOf(code: string | undefined): AuthError {
  switch (code) {
    case "invalid_credentials":
      return "invalid";
    case "email_not_confirmed":
      return "unconfirmed";
    case "weak_password":
      return "weak";
    case "email_address_invalid":
      return "email";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "rate";
    default:
      return "failed";
  }
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const name = field(form, "name").trim();
  const email = field(form, "email").trim();
  const password = field(form, "password");
  const kept = { name, email };

  if (name.length < 1 || name.length > 80) return { ...kept, error: "failed" };
  if (password.length < MIN_PASSWORD) return { ...kept, error: "weak" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    // The database trigger copies "name" into the profile; the role is never taken from here.
    options: { data: { name }, emailRedirectTo: callbackUrl(form) },
  });
  if (error) return { ...kept, error: errorOf(error.code) };

  // Supabase answers the same way for a taken address, so this reveals nothing about who has an account.
  return { sent: true, email };
}

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const email = field(form, "email").trim();
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: field(form, "password") });
  if (error) return { email, error: errorOf(error.code) };

  redirect(safeNext(field(form, "next")) ?? localePath(localeOf(form), "/dashboard"));
}

export async function signInWithGoogle(form: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl(form, safeNext(field(form, "next"))) },
  });
  redirect(error ? `${localePath(localeOf(form), "/login")}?error=failed` : data.url);
}

export async function signOut(form: FormData) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(localePath(localeOf(form), "/"));
}
