import { getUserId } from "@/lib/auth";
import { toListing, type SavedListing } from "@/lib/my-listings";
import { createClient } from "@/lib/supabase/server";

/** Whether the signed-in user is an admin. The database answers; any failure counts as "no". */
export async function isAdmin() {
  if (!(await getUserId())) return false;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_admin");
  if (error) console.error("Checking the admin role failed:", error.code, error.message);
  return data === true;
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
