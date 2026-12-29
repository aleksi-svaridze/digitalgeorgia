import { Suspense } from "react";
import { AccountBar, AccountSidebar, AccountSwitch } from "@/components/AccountNav";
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
  const nav = { locale, admin: isAdmin(), pending: getPendingCount(), unread: getUnreadCount(), t: t.account };
  return (
    // As tall as the screen below the header, so the bottom bar stays at the bottom on short pages too.
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col lg:min-h-0">
      <Container className="grid flex-1 grid-cols-[minmax(0,1fr)] content-start gap-x-10 py-6 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:py-10">
        <div className="max-lg:hidden">
          <Suspense>
            <AccountSidebar {...nav} />
          </Suspense>
        </div>
        <div className="min-w-0">
          <div className="mb-6 empty:hidden lg:hidden">
            <Suspense>
              <AccountSwitch {...nav} />
            </Suspense>
          </div>
          <Suspense>
            <BlockedNote />
          </Suspense>
          {children}
        </div>
      </Container>
      <div className="sticky bottom-0 z-30 min-h-14 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden">
        <Suspense>
          <AccountBar {...nav} />
        </Suspense>
      </div>
    </div>
  );
}
