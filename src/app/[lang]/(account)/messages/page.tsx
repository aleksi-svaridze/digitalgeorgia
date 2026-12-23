import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatView } from "@/components/ChatView";
import { LiveMessages } from "@/components/LiveMessages";
import { getI18n, pageMetadata } from "@/i18n/server";
import { requireUserId } from "@/lib/my-listings";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/messages", i18n.t.chat.title);
}

async function Conversations() {
  const { locale } = await getI18n();
  return (
    <>
      <LiveMessages />
      <ChatView userId={await requireUserId(locale)} />
    </>
  );
}

export default async function MessagesPage() {
  const { t } = await getI18n();
  return (
    <Suspense fallback={<p className="mt-6 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
      <Conversations />
    </Suspense>
  );
}
