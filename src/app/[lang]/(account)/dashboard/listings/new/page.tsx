import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingForm } from "@/components/ListingForm";
import { getI18n, pageMetadata } from "@/i18n/server";
import { isAdmin } from "@/lib/review";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/dashboard/listings/new", i18n.t.form.newTitle);
}

async function NewForm() {
  const { locale, t } = await getI18n();
  const admin = await isAdmin();
  return (
    <>
      <p className="mt-3 mb-10 text-muted-foreground">{admin ? t.form.adminIntro : t.form.newIntro}</p>
      <ListingForm locale={locale} t={admin ? { ...t.form, submit: t.form.publish } : t.form} labels={t.labels} listingLabels={t.listing} />
    </>
  );
}

export default async function NewListingPage() {
  const { t } = await getI18n();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">{t.form.newTitle}</h1>
      <Suspense fallback={<p className="mt-3 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <NewForm />
      </Suspense>
    </div>
  );
}
