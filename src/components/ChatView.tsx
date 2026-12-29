import { ArrowLeftIcon, MessageCircleIcon } from "lucide-react";
import Link from "next/link";
import type { SendResult } from "@/app/[lang]/(account)/messages/actions";
import { MessageForm } from "@/components/MessageForm";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { getI18n } from "@/i18n/server";
import { getConversations, type Message } from "@/lib/chat";
import type { Listing } from "@/lib/listings";
import { cn } from "@/lib/utils";

type Props = {
  userId: string;
  /** The open conversation. Phones show one pane at a time: the list, or "children". */
  activeId?: string;
  children?: React.ReactNode;
};

/** The list of conversations with the open one beside it. */
export async function ChatView({ userId, activeId, children }: Props) {
  const { t, href, localize, formatTime } = await getI18n();
  const conversations = await getConversations(userId);

  if (conversations.length === 0 && !children) {
    return (
      <Empty className="mt-6 bg-muted py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MessageCircleIcon />
          </EmptyMedia>
          <EmptyTitle className="text-lg">{t.chat.none}</EmptyTitle>
        </EmptyHeader>
        <EmptyContent>
          <Link href={href("/listings")} className={buttonVariants()}>{t.notFound.action}</Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="mt-6 grid h-[calc(100dvh-20rem)] min-h-96 lg:h-[75vh] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border md:grid-cols-[300px_minmax(0,1fr)]">
      <nav aria-label={t.chat.conversations} className={cn("min-h-0 overflow-y-auto md:block md:border-r", children && "hidden")}>
        <ul className="divide-y">
          {conversations.map(({ id, name, listing, last, unread }) => {
            const active = id === activeId;
            return (
              <li key={id}>
                <Link
                  href={href(`/messages/${id}`)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex gap-3 p-4 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset",
                    active && "md:bg-secondary",
                  )}
                >
                  <Avatar className="size-10">
                    <AvatarFallback>{[...name][0]}</AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold">{name}</span>
                      {unread > 0 && (
                        <Badge>
                          {unread}
                          <span className="sr-only">{t.chat.unread}</span>
                        </Badge>
                      )}
                    </span>
                    <span className="block truncate text-sm">{listing ? localize(listing).title : t.chat.listingGone}</span>
                    {last && (
                      <>
                        <span className={cn("block truncate text-sm", unread > 0 ? "font-medium" : "text-muted-foreground")}>{last.body}</span>
                        <span className="block text-xs text-muted-foreground">{formatTime(last.created_at)}</span>
                      </>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {children ?? <p className="m-auto p-4 text-muted-foreground max-md:hidden">{t.chat.choose}</p>}
    </div>
  );
}

type PaneProps = {
  userId: string;
  name: string;
  listing: Pick<Listing, "id" | "asset_type" | "title" | "translations" | "price" | "currency"> & { status: string } | null;
  messages: Message[];
  send: (form: FormData) => Promise<SendResult>;
};

/** One conversation: who it is with, the messages, and the field to write. */
export async function ChatPane({ userId, name, listing, messages, send }: PaneProps) {
  const { locale, t, href, localize, formatListingPrice, formatTime } = await getI18n();
  const about = listing && `${localize(listing).title}, ${formatListingPrice(listing)}`;
  const isPublic = listing?.status === "approved" || listing?.status === "sold";

  return (
    <section aria-label={`${t.chat.conversation}: ${name}`} className="flex min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b p-4">
        <Link href={href("/messages")} aria-label={t.chat.back} className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "md:hidden")}>
          <ArrowLeftIcon />
        </Link>
        <div className="min-w-0">
          <h2 className="truncate font-semibold">{name}</h2>
          {listing && isPublic ? (
            <Link href={href(`/listings/${listing.id}`)} className="block truncate text-sm text-primary max-lg:-my-3 max-lg:py-3 underline-offset-4 hover:underline">
              {about}
            </Link>
          ) : (
            <p className="truncate text-sm text-muted-foreground">{about ?? t.chat.listingGone}</p>
          )}
        </div>
      </div>
      {/* Reversed, so the browser keeps the newest message in view without a script. */}
      <div role="log" tabIndex={0} aria-label={t.chat.conversation} className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset">
        {messages.length === 0 && <p className="m-auto p-4 text-muted-foreground">{t.chat.empty}</p>}
        <ol className="flex flex-col gap-3 p-4 empty:hidden">
          {messages.map(({ id, sender_id, body, created_at }) => {
            const mine = sender_id === userId;
            return (
              <li key={id} className={cn("max-w-[80%]", mine ? "self-end text-right" : "self-start")}>
                <p className={cn("inline-block rounded-2xl px-4 py-2.5 text-left leading-relaxed whitespace-pre-line wrap-anywhere", mine ? "bg-brand text-white" : "bg-muted")}>
                  <span className="sr-only">{`${mine ? t.chat.you : name}: `}</span>
                  {body}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  <time dateTime={created_at}>{formatTime(created_at)}</time>
                </p>
              </li>
            );
          })}
        </ol>
      </div>
      <MessageForm send={send} locale={locale} t={{ message: t.chat.message, send: t.chat.send }} failed={t.form.failed} />
    </section>
  );
}
