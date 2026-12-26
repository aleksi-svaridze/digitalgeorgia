import type { Metadata } from "next";
import { Suspense } from "react";
import { NameForm } from "@/components/NameForm";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getAccount } from "@/lib/account";
import { getClaims } from "@/lib/auth";
import { requireUserId } from "@/lib/my-listings";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/dashboard/settings", i18n.t.account.settings);
}

async function Settings() {
  const { locale, t, formatDate } = await getI18n();
  await requireUserId(locale);
  const [account, claims] = await Promise.all([getAccount(), getClaims()]);
  return (
    <>
      <NameForm name={account?.name ?? ""} locale={locale} t={t.settings} failed={t.form.failed} />
      <dl className="mt-8 grid max-w-md gap-5 border-t pt-6">
        <div className="grid gap-1">
          <dt className="text-sm font-medium">{t.auth.email}</dt>
          <dd className="wrap-anywhere">{claims?.email}</dd>
          <dd className="text-sm text-muted-foreground">{t.settings.emailHint}</dd>
        </div>
        {account?.created_at && (
          <div className="grid gap-1">
            <dt className="text-sm font-medium">{t.settings.registered}</dt>
            <dd>{formatDate(account.created_at)}</dd>
          </div>
        )}
      </dl>
    </>
  );
}

export default async function SettingsPage() {
  const { t } = await getI18n();
  return (
    <>
      <h1 className="text-2xl font-bold">{t.account.settings}</h1>
      <Suspense fallback={<p className="mt-6 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <Settings />
      </Suspense>
    </>
  );
}
