import type { Metadata } from "next";
import { ChatView } from "@/components/ChatView";
import { demoConversations } from "@/lib/demo";

export const metadata: Metadata = { title: "შეტყობინებები" };

export default function MessagesPage() {
  return <ChatView conversation={demoConversations[0]} mobilePane="list" />;
}
