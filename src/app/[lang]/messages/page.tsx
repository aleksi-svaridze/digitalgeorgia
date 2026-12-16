import type { Metadata } from "next";
import { ChatView } from "@/components/ChatView";
import { getI18n, pageMetadata } from "@/i18n/server";
import { conversationIds } from "@/lib/demo";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/messages", i18n.t.chat.title);
}

export default function MessagesPage() {
  return <ChatView conversationId={conversationIds[0]} mobilePane="list" />;
}
