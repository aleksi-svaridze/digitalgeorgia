"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect } from "react";
import { markRead } from "@/app/[lang]/(account)/messages/actions";
import { createClient } from "@/lib/supabase/client";

type Props = {
  /** The open conversation, and how many of its messages are unread. */
  conversationId?: string;
  unread?: number;
};

/** Reloads the page's data when a message arrives, and marks messages as read once they are on screen. */
export function LiveMessages({ conversationId, unread = 0 }: Props) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let left = false;
    // RLS applies here too: only messages of the user's own conversations arrive.
    const channel = supabase
      .channel("my-messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, () => router.refresh());
    supabase.realtime.setAuth().then(() => {
      if (!left) channel.subscribe();
    });
    // Phones cut the connection in the background, so catch up on return.
    const catchUp = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", catchUp);
    return () => {
      left = true;
      document.removeEventListener("visibilitychange", catchUp);
      void supabase.removeChannel(channel);
    };
  }, [router]);

  useEffect(() => {
    if (!conversationId || unread === 0) return;
    const read = () => {
      if (document.visibilityState === "visible") startTransition(() => markRead(conversationId));
    };
    read();
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, [conversationId, unread]);

  return null;
}
