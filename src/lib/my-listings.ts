import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { getUserId } from "@/lib/auth";
import type { Listing } from "@/lib/listings";
import { createClient } from "@/lib/supabase/server";

/** A listing as stored in the database. */
export type SavedListing = Omit<Listing, "seller_name">;

/** Listing marks missing values as undefined, the database as null. */
export const toListing = <T extends SavedListing>(row: object) =>
  Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null)) as T;

export async function requireUserId(locale: Locale) {
  return (await getUserId()) ?? redirect(localePath(locale, "/login"));
}

/** The signed-in seller's listings, newest first; with an id, only that one. */
export async function getMyListings(locale: Locale, id?: string): Promise<SavedListing[]> {
  const userId = await requireUserId(locale);
  const supabase = await createClient();
  // RLS also shows everyone's published listings, so the owner must be named here.
  let query = supabase.from("listings").select("*").eq("seller_id", userId);
  if (id) query = query.eq("id", id);
  const { data, error } = await query.order("created_at", { ascending: false });
  // The address held something that is not a uuid.
  if (error?.code === "22P02") return [];
  if (error) throw new Error(`Loading listings failed: ${error.message}`);
  return data.map((row) => toListing(row));
}
