import { Suspense } from "react";
import { AccountNav } from "@/components/AccountNav";
import { Container } from "@/components/Container";
import { getI18n } from "@/i18n/server";
import { getUnreadCount } from "@/lib/chat";
import { getPendingCount, isAdmin, isBlocked } from "@/lib/review";

async function BlockedNote() {
  if (!(await isBlocked())) return null;
  const { t } = await getI18n();
  return <p role="status" className="mb-6 rounded-lg bg-destructive/10 px-4 py-3 text-sm leading-relaxed text-destructive">{t.account.blocked}</p>;
}

/** The personal pages. Each page checks the user itself; the menu only decides which links to show. */
export default async function AccountLayout({ children }: LayoutProps<"/[lang]">) {
  const { locale, t } = await getI18n();
  return (
    <Container className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 py-6 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:py-10">
      <Suspense fallback={<div className="min-h-13" />}>
        <AccountNav locale={locale} admin={isAdmin()} pending={getPendingCount()} unread={getUnreadCount()} t={t.account} />
      </Suspense>
      <div className="min-w-0">
        <Suspense>
          <BlockedNote />
        </Suspense>
        {children}
      </div>
    </Container>
  );
}
