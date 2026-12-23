import type { Metadata } from "next";
import { ListingForm } from "@/components/ListingForm";
import { getI18n, pageMetadata } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/dashboard/listings/new", i18n.t.form.newTitle);
}

export default async function NewListingPage() {
  const { locale, t } = await getI18n();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">{t.form.newTitle}</h1>
      <p className="mt-3 mb-10 text-muted-foreground">
        {t.form.newIntro}
      </p>
      <ListingForm locale={locale} t={t.form} labels={t.labels} listingLabels={t.listing} />
    </div>
  );
}
