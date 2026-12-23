"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { localePath } from "@/i18n/config";
import { field, localeOf } from "@/lib/form";
import { requireUserId } from "@/lib/my-listings";
import { getUserId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type SendResult = { failed?: boolean };

const MAX_BODY = 2000;

// The database's RLS decides who may write where; these actions only shape the request.

async function insertMessage(conversation_id: string, sender_id: string, form: FormData) {
  const body = field(form, "body").replaceAll("\r\n", "\n").trim();
  if (!body || body.length > MAX_BODY) return false;
  const supabase = await createClient();
  const { error } = await supabase.from("messages").insert({ conversation_id, sender_id, body });
  if (error) console.error("Sending a message failed:", error.code, error.message);
  return !error;
}

export async function sendMessage(conversationId: string, form: FormData): Promise<SendResult> {
  const userId = await requireUserId(localeOf(form));
  if (!(await insertMessage(conversationId, userId, form))) return { failed: true };
  refresh();
  return {};
}

/** Sends the first message about a listing, creating the conversation. */
export async function startConversation(listingId: string, form: FormData): Promise<SendResult> {
  const locale = localeOf(form);
  const userId = await requireUserId(locale);
  if (!field(form, "body").trim()) return { failed: true };

  const supabase = await createClient();
  const created = await supabase
    .from("conversations")
    .insert({ listing_id: listingId, buyer_id: userId })
    .select("id")
    .maybeSingle();
  let id = created.data?.id as string | undefined;
  // Already started, for example in another tab.
  if (created.error?.code === "23505") {
    const existing = await supabase
      .from("conversations")
      .select("id")
      .eq("listing_id", listingId)
      .eq("buyer_id", userId)
      .maybeSingle();
    id = existing.data?.id;
  } else if (created.error) {
    console.error("Starting a conversation failed:", created.error.code, created.error.message);
  }
  if (!id || !(await insertMessage(id, userId, form))) return { failed: true };

  redirect(localePath(locale, `/messages/${id}`));
}

/** Marks the other person's messages as read. */
export async function markRead(conversationId: string) {
  const userId = await getUserId();
  if (!userId) return;
  const supabase = await createClient();
  const { error } = await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .neq("sender_id", userId)
    .is("read_at", null);
  if (error) console.error("Marking messages as read failed:", error.code, error.message);
  else refresh();
}
