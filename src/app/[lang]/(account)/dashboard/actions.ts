"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { localePath } from "@/i18n/config";
import { localeOf } from "@/lib/form";
import { parseListing } from "@/lib/listing-input";
import { LISTINGS_TAG } from "@/lib/listings";
import { requireUserId } from "@/lib/my-listings";
import { isAdmin } from "@/lib/review";
import { createClient } from "@/lib/supabase/server";

export type ListingState = { error?: "invalid" | "failed" };

// Every query names the owner: RLS alone would let an admin change other people's listings here.

/** Adds a listing, or updates the one with this id. The database sends changed listings back to review. */
export async function saveListing(id: string | undefined, _: ListingState, form: FormData): Promise<ListingState> {
  const locale = localeOf(form);
  const seller_id = await requireUserId(locale);
  const row = parseListing(form, seller_id);
  if (!row) return { error: "invalid" };

  const supabase = await createClient();
  const table = supabase.from("listings");
  const { data, error } = await (id
    ? table.update(row).eq("id", id).eq("seller_id", seller_id)
    // An admin has no one to review them. The database ignores this status from everyone else.
    : table.insert({ ...row, seller_id, ...((await isAdmin()) && { status: "approved" }) })
  ).select("id");
  if (error) console.error("Saving a listing failed:", error.code, error.message);
  if (!data?.length) return { error: "failed" };

  updateTag(LISTINGS_TAG);
  redirect(localePath(locale, "/dashboard/listings"));
}

export async function markSold(id: string, _: ListingState, form: FormData): Promise<ListingState> {
  const userId = await requireUserId(localeOf(form));
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .update({ status: "sold" })
    .eq("id", id)
    .eq("seller_id", userId)
    .eq("status", "approved")
    .select("id");
  if (!data?.length) return { error: "failed" };
  updateTag(LISTINGS_TAG);
  return {};
}

export async function deleteListing(id: string, _: ListingState, form: FormData): Promise<ListingState> {
  const userId = await requireUserId(localeOf(form));
  const supabase = await createClient();
  const { data } = await supabase.from("listings").delete().eq("id", id).eq("seller_id", userId).select("id");
  if (!data?.length) return { error: "failed" };
  updateTag(LISTINGS_TAG);
  return {};
}
