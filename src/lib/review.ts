import { notFound } from "next/navigation";
import { cache } from "react";
import { getUserId } from "@/lib/auth";
import { toListing, type SavedListing } from "@/lib/my-listings";
import { createClient } from "@/lib/supabase/server";

/** Whether the signed-in user is an admin. The database answers; any failure counts as "no". */
export const isAdmin = cache(async () => {
  if (!(await getUserId())) return false;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_admin");
  if (error) console.error("Checking the admin role failed:", error.code, error.message);
  return data === true;
});

/** For admin pages: everyone else sees "not found". */
export async function requireAdmin() {
  if (!(await isAdmin())) notFound();
}

export type PendingListing = SavedListing & { updated_at: string; seller: { name: string } };

/** Listings waiting for review, longest-waiting first. RLS returns them only to admins. */
export async function getPendingListings() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select("*, seller:profiles!listings_seller_id_fkey(name)")
    .eq("status", "pending")
    .order("updated_at")
    // shortcut: the rest appear as these are reviewed; add pages if the queue often exceeds 50.
    .limit(50);
  if (error) throw new Error(`Loading the review queue failed: ${error.message}`);
  return data.map((row) => toListing<PendingListing>(row));
}

/** How many listings wait for review, for the menu. Zero for everyone but admins. */
export async function getPendingCount() {
  if (!(await isAdmin())) return 0;
  const supabase = await createClient();
  const { count, error } = await supabase.from("listings").select("id", { count: "exact", head: true }).eq("status", "pending");
  if (error) console.error("Counting pending listings failed:", error.code, error.message);
  return count ?? 0;
}

/** Everyone's listings, newest first. RLS returns unpublished ones only to admins. */
export async function getAllListings() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select("*, seller:profiles!listings_seller_id_fkey(name)")
    .order("created_at", { ascending: false })
    // shortcut: only the newest 500 are shown and counted; add pages when there are more.
    .limit(500);
  if (error) throw new Error(`Loading all listings failed: ${error.message}`);
  return data.map((row) => toListing<PendingListing>(row));
}

type User = { id: string; name: string; created_at: string; listings: { count: number }[] };

/** The newest accounts and the number of all accounts. */
export async function getUsers() {
  const supabase = await createClient();
  const { data, count, error } = await supabase
    .from("profiles")
    .select("id, name, created_at, listings(count)", { count: "exact" })
    .order("created_at", { ascending: false })
    // shortcut: only the newest 200 are shown; add pages or a search when there are more.
    .limit(200)
    .overrideTypes<User[], { merge: false }>();
  if (error) throw new Error(`Loading users failed: ${error.message}`);
  return { users: data, total: count ?? data.length };
}
