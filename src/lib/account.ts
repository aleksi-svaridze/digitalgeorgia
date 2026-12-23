import { cache } from "react";
import { getUserId } from "@/lib/auth";
import { isAdmin } from "@/lib/review";
import { createClient } from "@/lib/supabase/server";

export type Account = { name: string; admin: boolean };

/** The signed-in user's name and whether they are an admin, or null. A failure must not break every page. */
export const getAccount = cache(async (): Promise<Account | null> => {
  const userId = await getUserId();
  if (!userId) return null;
  const supabase = await createClient();
  const [{ data, error }, admin] = await Promise.all([
    supabase.from("profiles").select("name").eq("id", userId).maybeSingle(),
    isAdmin(),
  ]);
  if (error) console.error("Loading the account failed:", error.code, error.message);
  return { name: data?.name ?? "", admin };
});
