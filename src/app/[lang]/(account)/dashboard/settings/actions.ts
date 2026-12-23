"use server";

import { updateTag } from "next/cache";
import { field, localeOf } from "@/lib/form";
import { LISTINGS_TAG } from "@/lib/listings";
import { requireUserId } from "@/lib/my-listings";
import { createClient } from "@/lib/supabase/server";

export type NameState = { result?: "saved" | "failed" };

/** Changes the name other people see. The database accepts the same lengths. */
export async function saveName(_: NameState, form: FormData): Promise<NameState> {
  const userId = await requireUserId(localeOf(form));
  const name = field(form, "name").trim();
  if (name.length < 1 || name.length > 80) return { result: "failed" };

  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").update({ name }).eq("id", userId).select("id");
  if (error) console.error("Saving a name failed:", error.code, error.message);
  if (!data?.length) return { result: "failed" };
  // Public listings show the seller's name.
  updateTag(LISTINGS_TAG);
  return { result: "saved" };
}
