import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatView } from "@/components/ChatView";
import { demoConversations } from "@/lib/demo";

export const metadata: Metadata = { title: "მიმოწერა" };

export function generateStaticParams() {
  return demoConversations.map(({ id }) => ({ id }));
}

export default async function ConversationPage({ params }: PageProps<"/messages/[id]">) {
  const { id } = await params;
  const conversation = demoConversations.find((item) => item.id === id);
  if (!conversation) notFound();

  return <ChatView conversation={conversation} mobilePane="chat" />;
}
