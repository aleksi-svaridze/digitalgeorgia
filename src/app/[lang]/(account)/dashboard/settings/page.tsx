import type { Metadata } from "next";
import { Suspense } from "react";
import { NameForm } from "@/components/NameForm";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getAccount } from "@/lib/account";
import { requireUserId } from "@/lib/my-listings";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/dashboard/settings", i18n.t.account.settings);
}

async function Settings() {
  const { locale, t } = await getI18n();
  await requireUserId(locale);
  const account = await getAccount();
  return <NameForm name={account?.name ?? ""} locale={locale} t={t.settings} failed={t.form.failed} />;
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
