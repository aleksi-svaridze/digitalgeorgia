import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListingForm } from "@/components/ListingForm";
import { getI18n } from "@/i18n/server";
import { getMyListings } from "@/lib/my-listings";
import { isAdmin } from "@/lib/review";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.form.editTitle };
}

type Props = PageProps<"/[lang]/dashboard/listings/[id]/edit">;

async function EditForm({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const { locale, t } = await getI18n();
  const [listing] = await getMyListings(locale, id);
  if (!listing) notFound();

  return (
    <>
      <p className="mt-3 mb-10 text-muted-foreground">{!(await isAdmin()) && t.form.editIntro}</p>
      <ListingForm listing={listing} locale={locale} t={t.form} labels={t.labels} listingLabels={t.listing} />
    </>
  );
}

export default async function EditListingPage({ params }: Props) {
  const { t } = await getI18n();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">{t.form.editTitle}</h1>
      <Suspense fallback={<p className="mt-3 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <EditForm params={params} />
      </Suspense>
    </div>
  );
}
