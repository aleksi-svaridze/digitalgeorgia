// Called when a client is created, not at import time. The build needs both variables too:
// it reads the published listings to prerender the home page and the catalogue.
export function getSupabaseEnv() {
  // NEXT_PUBLIC_ variables must be read by their literal names to reach the browser.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase variables are missing; see .env.example");
  }
  return { url, key };
}
