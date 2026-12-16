import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { ListingForm } from "@/components/ListingForm";
import { getI18n } from "@/i18n/server";
import { getDemo, myListingIds } from "@/lib/demo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.form.editTitle };
}

export function generateStaticParams() {
  return myListingIds.map((id) => ({ id }));
}

export default async function EditListingPage({ params }: PageProps<"/[lang]/dashboard/listings/[id]/edit">) {
  const { id } = await params;
  const { locale, t } = await getI18n();
  const listing = getDemo(locale).myListings.find((item) => item.id === id);
  if (!listing) notFound();

  return (
    <Container className="max-w-3xl py-10">
      <h1 className="text-3xl font-bold">{t.form.editTitle}</h1>
      <p className="mt-3 mb-10 text-muted-foreground">
        {t.form.editIntro}
      </p>
      <ListingForm listing={listing} t={t.form} labels={t.labels} />
    </Container>
  );
}
