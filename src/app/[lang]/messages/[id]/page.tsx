import type { Metadata } from "next";
import { ChatView } from "@/components/ChatView";
import { getI18n } from "@/i18n/server";
import { conversationIds } from "@/lib/demo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.chat.conversation };
}

export function generateStaticParams() {
  return conversationIds.map((id) => ({ id }));
}

export default async function ConversationPage({ params }: PageProps<"/[lang]/messages/[id]">) {
  const { id } = await params;
  return <ChatView conversationId={id} mobilePane="chat" />;
}
