"use server";

import { updateTag } from "next/cache";
import { field } from "@/lib/form";
import { LISTINGS_TAG } from "@/lib/listings";
import { isAdmin } from "@/lib/review";
import { createClient } from "@/lib/supabase/server";

export type ReviewState = { error?: "reasonMissing" | "changed" | "failed" };

const MAX_REASON = 1000;

/** Approves or rejects the version of a listing that the admin saw, named by its updated_at. */
export async function reviewListing(id: string, updatedAt: string, _: ReviewState, form: FormData): Promise<ReviewState> {
  if (!(await isAdmin())) return { error: "failed" };

  const decision = field(form, "decision");
  const reason = field(form, "reason").trim();
  if (decision !== "approve" && decision !== "reject") return { error: "failed" };
  if (decision === "reject" && !reason) return { error: "reasonMissing" };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .update(
      decision === "approve"
        ? { status: "approved", rejection_reason: null }
        : { status: "rejected", rejection_reason: reason.slice(0, MAX_REASON) },
    )
    .eq("id", id)
    .eq("status", "pending")
    // The seller may have edited the listing after this page was opened.
    .eq("updated_at", updatedAt)
    .select("id");
  if (error) {
    console.error("Reviewing a listing failed:", error.code, error.message);
    return { error: "failed" };
  }

  updateTag(LISTINGS_TAG);
  return data.length ? {} : { error: "changed" };
}

/** Blocks or unblocks a user. The database refuses anyone but admins, and never blocks an admin. */
export async function setBlocked(target: string, blocked: boolean): Promise<{ error?: "failed" }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("set_blocked", { target, blocked });
  if (error) console.error("Blocking a user failed:", error.code, error.message);
  if (data !== true) return { error: "failed" };
  // Their listings leave the public pages, or come back.
  updateTag(LISTINGS_TAG);
  return {};
}
