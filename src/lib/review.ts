import { notFound } from "next/navigation";
import { cache } from "react";
import { getUserId } from "@/lib/auth";
import { LISTING_STATUSES, type AssetType, type ListingStatus } from "@/lib/constants";
import { likePattern, quoted } from "@/lib/like";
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

const PAGE_SIZE = 20;

export type AdminFilters = { q: string; type?: AssetType; status?: ListingStatus; page: number };

/**
 * One page of everyone's listings, newest first, with the number of listings in each status.
 * RLS returns unpublished ones only to admins.
 */
export async function getAllListings({ q, type, status, page }: AdminFilters) {
  const supabase = await createClient();
  let search: string | undefined;
  if (q) {
    // shortcut: finds listings of at most 100 sellers with a matching name; search in the database when names repeat more.
    const { data, error } = await supabase.from("profiles").select("id").ilike("name", likePattern(q)).limit(100);
    if (error) throw new Error(`Searching sellers failed: ${error.message}`);
    const titles = ["title", "translations->en->>title", "translations->de->>title", "translations->ru->>title"];
    search = [...titles.map((title) => `${title}.ilike.${quoted(likePattern(q))}`), ...data.map(({ id }) => `seller_id.eq.${id}`)].join(",");
  }

  const counted = await Promise.all(
    LISTING_STATUSES.map(async (item) => {
      let query = supabase.from("listings").select("id", { count: "exact", head: true }).eq("status", item);
      if (type) query = query.eq("asset_type", type);
      if (search) query = query.or(search);
      const { count, error } = await query;
      if (error) throw new Error(`Counting listings failed: ${error.message}`);
      return [item, count ?? 0] as const;
    }),
  );
  const counts = Object.fromEntries(counted) as Record<ListingStatus, number>;
  const total = status ? counts[status] : counted.reduce((sum, [, count]) => sum + count, 0);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // An old link may name a page that no longer exists.
  const current = Math.min(page, pages);

  let query = supabase.from("listings").select("*, seller:profiles!listings_seller_id_fkey(name)");
  if (type) query = query.eq("asset_type", type);
  if (status) query = query.eq("status", status);
  if (search) query = query.or(search);
  const { data, error } = await query
    .order("created_at", { ascending: false })
    // Listings created at the same moment must not repeat on or skip between pages.
    .order("id")
    .range((current - 1) * PAGE_SIZE, current * PAGE_SIZE - 1);
  if (error) throw new Error(`Loading all listings failed: ${error.message}`);
  return { listings: data.map((row) => toListing<PendingListing>(row)), counts, page: current, pages };
}

/** Whether the signed-in user is blocked, for the note on their pages. The database enforces the block itself. */
export async function isBlocked() {
  if (!(await getUserId())) return false;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_blocked");
  if (error) console.error("Checking the block failed:", error.code, error.message);
  return data === true;
}

type User = { id: string; name: string; created_at: string; listings: { count: number }[] };

/** The newest accounts, the number of all accounts and the ids of the blocked ones. */
export async function getUsers() {
  const supabase = await createClient();
  const [{ data, count, error }, blocked] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, name, created_at, listings(count)", { count: "exact" })
      .order("created_at", { ascending: false })
      // shortcut: only the newest 200 are shown; add pages or a search when there are more.
      .limit(200)
      .overrideTypes<User[], { merge: false }>(),
    supabase.rpc("blocked_users"),
  ]);
  if (error) throw new Error(`Loading users failed: ${error.message}`);
  if (blocked.error) throw new Error(`Loading blocked users failed: ${blocked.error.message}`);
  return { users: data, total: count ?? data.length, blocked: new Set<string>(blocked.data) };
}
