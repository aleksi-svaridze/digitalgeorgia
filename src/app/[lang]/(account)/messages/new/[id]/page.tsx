import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ChatPane, ChatView } from "@/components/ChatView";
import { getI18n } from "@/i18n/server";
import { getListingContact } from "@/lib/chat";
import { getPublicListing } from "@/lib/listings";
import { requireUserId } from "@/lib/my-listings";
import { startConversation } from "../../actions";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.chat.conversation };
}

/** A chat with a listing's seller before the first message. */
async function NewConversation({ params }: PageProps<"/[lang]/messages/new/[id]">) {
  const { id } = await params;
  const { locale, href } = await getI18n();
  const userId = await requireUserId(locale);
  const listing = await getPublicListing(id);
  if (!listing) notFound();

  const { conversationId, own } = await getListingContact(userId, id);
  if (own) redirect(href("/dashboard/listings"));
  if (conversationId) redirect(href(`/messages/${conversationId}`));
  if (listing.status !== "approved") notFound();

  return (
    <ChatView userId={userId}>
      <ChatPane userId={userId} name={listing.seller_name} listing={listing} messages={[]} send={startConversation.bind(null, id)} />
    </ChatView>
  );
}

export default async function NewConversationPage(props: PageProps<"/[lang]/messages/new/[id]">) {
  const { t } = await getI18n();
  return (
    <Suspense fallback={<p className="mt-6 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
      <NewConversation {...props} />
    </Suspense>
  );
}
