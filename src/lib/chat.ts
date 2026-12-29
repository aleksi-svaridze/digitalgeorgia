import { getUserId } from "@/lib/auth";
import type { AssetType, Currency } from "@/lib/constants";
import type { Translations } from "@/lib/listings";
import { createClient } from "@/lib/supabase/server";

/** The listing is null when it was deleted, or when it is unpublished and belongs to the other person. */
type ChatListing = {
  id: string;
  asset_type: AssetType;
  title: string;
  translations?: Translations;
  price: number;
  currency: Currency;
  status: string;
} | null;
type Name = { name: string };
type Participants = { id: string; buyer_id: string; listing: ChatListing; buyer: Name; seller: Name };
type ListRow = Participants & { last: { body: string; created_at: string }[]; unread: { count: number }[] };

export type Message = { id: string; sender_id: string; body: string; read_at: string | null; created_at: string };

const PARTICIPANTS =
  "id, buyer_id, listing:listings(id, asset_type, title, translations, price, currency, status), " +
  "buyer:profiles!conversations_buyer_id_fkey(name), seller:profiles!conversations_seller_id_fkey(name)";

const otherName = ({ buyer_id, buyer, seller }: Participants, userId: string) =>
  (buyer_id === userId ? seller : buyer).name;

const isMine = (userId: string) => `buyer_id.eq.${userId},seller_id.eq.${userId}`;

/** The user's conversations, both buying and selling, latest first. RLS hides everyone else's. */
export async function getConversations(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select(`${PARTICIPANTS}, last:messages(body, created_at), unread:messages(count)`)
    .or(isMine(userId))
    .is("unread.read_at", null)
    .neq("unread.sender_id", userId)
    .order("created_at", { referencedTable: "last", ascending: false })
    .limit(1, { referencedTable: "last" })
    .order("last_message_at", { ascending: false })
    // shortcut: older conversations open only by their address; add pages when someone has more than 100.
    .limit(100)
    .overrideTypes<ListRow[], { merge: false }>();
  if (error) throw new Error(`Loading conversations failed: ${error.message}`);
  return data.map((row) => ({
    id: row.id,
    name: otherName(row, userId),
    listing: row.listing,
    last: row.last.at(0),
    unread: row.unread.at(0)?.count ?? 0,
  }));
}

/** One conversation with its messages, oldest first, or null if the user takes no part in it. */
export async function getConversation(userId: string, id: string) {
  const supabase = await createClient();
  const [conversation, messages] = await Promise.all([
    supabase.from("conversations").select(PARTICIPANTS).eq("id", id).maybeSingle().overrideTypes<Participants, { merge: false }>(),
    supabase
      .from("messages")
      .select("id, sender_id, body, read_at, created_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: false })
      // shortcut: only the latest 200 messages are shown; load older ones on demand if chats get that long.
      .limit(200)
      .overrideTypes<Message[], { merge: false }>(),
  ]);
  // The address held something that is not a uuid.
  if (conversation.error?.code === "22P02") return null;
  const error = conversation.error ?? messages.error;
  if (error) throw new Error(`Loading a conversation failed: ${error.message}`);
  if (!conversation.data) return null;
  return {
    name: otherName(conversation.data, userId),
    listing: conversation.data.listing,
    messages: (messages.data ?? []).reverse(),
  };
}

/** The user's existing conversation about a listing, if there is one, and whether the listing is their own. */
export async function getListingContact(userId: string, listingId: string) {
  const supabase = await createClient();
  const [conversation, own] = await Promise.all([
    supabase.from("conversations").select("id").eq("listing_id", listingId).eq("buyer_id", userId).maybeSingle(),
    supabase.from("listings").select("id").eq("id", listingId).eq("seller_id", userId).maybeSingle(),
  ]);
  const error = conversation.error ?? own.error;
  if (error) throw new Error(`Looking for a conversation failed: ${error.message}`);
  return { conversationId: conversation.data?.id as string | undefined, own: own.data !== null };
}

/** How many conversations have unread messages, for the header. A failure must not break every page. */
export async function getUnreadCount() {
  const userId = await getUserId();
  if (!userId) return 0;
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("conversations")
    .select("id, messages!inner(id)", { count: "exact", head: true })
    .or(isMine(userId))
    .is("messages.read_at", null)
    .neq("messages.sender_id", userId);
  if (error) console.error("Counting unread conversations failed:", error.code, error.message);
  return count ?? 0;
}
