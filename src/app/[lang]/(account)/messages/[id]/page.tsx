import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChatPane, ChatView } from "@/components/ChatView";
import { LiveMessages } from "@/components/LiveMessages";
import { getI18n } from "@/i18n/server";
import { getConversation } from "@/lib/chat";
import { requireUserId } from "@/lib/my-listings";
import { sendMessage } from "../actions";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.chat.conversation };
}

async function Conversation({ params }: PageProps<"/[lang]/messages/[id]">) {
  const { id } = await params;
  const { locale } = await getI18n();
  const userId = await requireUserId(locale);
  const conversation = await getConversation(userId, id);
  if (!conversation) notFound();
  const unread = conversation.messages.filter(({ sender_id, read_at }) => sender_id !== userId && !read_at).length;

  return (
    <>
      <LiveMessages conversationId={id} unread={unread} />
      <ChatView userId={userId} activeId={id}>
        <ChatPane key={id} userId={userId} {...conversation} send={sendMessage.bind(null, id)} />
      </ChatView>
    </>
  );
}

export default async function ConversationPage(props: PageProps<"/[lang]/messages/[id]">) {
  const { t } = await getI18n();
  return (
    <Suspense fallback={<p className="mt-6 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
      <Conversation {...props} />
    </Suspense>
  );
}
