import { ArrowLeftIcon, SendIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getI18n } from "@/i18n/server";
import { getDemo } from "@/lib/demo";
import { cn } from "@/lib/utils";

type Props = {
  /** Not set for a chat that has not started; "listingId" says what it will be about. */
  conversationId?: string;
  listingId?: string;
  /** Phones show one pane at a time: the list on /messages, the chat on /messages/[id]. */
  mobilePane: "list" | "chat";
};

export async function ChatView({ conversationId, listingId, mobilePane }: Props) {
  const { locale, t, href, formatPrice } = await getI18n();
  const { conversations, publicListings } = getDemo(locale);
  const existing = conversations.find(({ id }) => id === conversationId);
  const listing = publicListings.find(({ id }) => id === (existing?.listing_id ?? listingId));
  const conversation = existing ?? (listing && { id: "new", with_name: listing.seller_name, messages: [] });
  if (!conversation) notFound();

  return (
    <Container className="py-8">
      <h1 className="text-3xl font-bold">{t.chat.title}</h1>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border md:min-h-[560px] md:grid-cols-[300px_minmax(0,1fr)]">
        <nav aria-label={t.chat.conversations} className={cn("md:block md:border-r", mobilePane === "chat" && "hidden")}>
          <ul className="divide-y">
            {conversations.map((item) => {
              const active = item.id === conversation.id;
              return (
                <li key={item.id}>
                  <Link
                    href={href(`/messages/${item.id}`)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex gap-3 p-4 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset",
                      active && "md:bg-secondary",
                    )}
                  >
                    <Avatar className="size-10">
                      <AvatarFallback>{item.with_name[0]}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between gap-2">
                        <span className="truncate font-semibold">{item.with_name}</span>
                        <span className="text-sm text-muted-foreground">{item.messages.at(-1)?.time}</span>
                      </span>
                      <span className="block truncate text-sm text-muted-foreground">{item.messages.at(-1)?.body}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <section aria-label={`${t.chat.conversation}: ${conversation.with_name}`} className={cn("flex-col md:flex", mobilePane === "chat" ? "flex min-h-[70vh]" : "hidden")}>
          <div className="flex items-center gap-3 border-b p-4">
            <Link href={href("/messages")} aria-label={t.chat.back} className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "md:hidden")}>
              <ArrowLeftIcon />
            </Link>
            <div className="min-w-0">
              <h2 className="font-semibold">{conversation.with_name}</h2>
              {listing && (
                <Link href={href(`/listings/${listing.id}`)} className="block truncate text-sm text-primary max-lg:-my-3 max-lg:py-3 underline-offset-4 hover:underline">
                  {listing.title}, {formatPrice(listing.price, listing.currency)}
                </Link>
              )}
            </div>
          </div>
          {conversation.messages.length === 0 && (
            <p className="m-auto p-4 text-muted-foreground">{t.chat.empty}</p>
          )}
          <ol className="flex flex-1 flex-col empty:hidden justify-end gap-3 p-4">
            {conversation.messages.map(({ sender, body, time }, index) => (
              <li key={index} className={cn("max-w-[80%]", sender === "me" ? "self-end text-right" : "self-start")}>
                <p className={cn("inline-block rounded-2xl px-4 py-2.5 text-left leading-relaxed", sender === "me" ? "bg-brand text-white" : "bg-muted")}>
                  <span className="sr-only">{`${sender === "me" ? t.chat.you : conversation.with_name}: `}</span>
                  {body}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{time}</p>
              </li>
            ))}
          </ol>
          {/* Sending is enabled together with Supabase Realtime (stage 5). */}
          <form className="flex gap-2 border-t p-4">
            <Input aria-label={t.chat.message} placeholder={t.chat.soon} disabled />
            <Button type="button" size="icon" className="size-11" disabled aria-label={t.chat.send}>
              <SendIcon />
            </Button>
          </form>
        </section>
      </div>
    </Container>
  );
}
