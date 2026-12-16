import type { Metadata } from "next";
import { ChatView } from "@/components/ChatView";
import { getI18n } from "@/i18n/server";
import { publicListingIds } from "@/lib/demo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.chat.conversation };
}

export function generateStaticParams() {
  return publicListingIds.map((id) => ({ id }));
}

/** A chat with a listing's seller before the first message. */
export default async function NewConversationPage({ params }: PageProps<"/[lang]/messages/new/[id]">) {
  const { id } = await params;
  return <ChatView listingId={id} mobilePane="chat" />;
}
