import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { ListingForm } from "@/components/ListingForm";
import { myListings } from "@/lib/demo";

export const metadata: Metadata = { title: "განცხადების რედაქტირება" };

export function generateStaticParams() {
  return myListings.map(({ id }) => ({ id }));
}

export default async function EditListingPage({ params }: PageProps<"/dashboard/listings/[id]/edit">) {
  const { id } = await params;
  const listing = myListings.find((item) => item.id === id);
  if (!listing) notFound();

  return (
    <Container className="max-w-3xl py-10">
      <h1 className="text-3xl font-bold">განცხადების რედაქტირება</h1>
      <p className="mt-3 mb-10 text-muted-foreground">
        ცვლილების შემდეგ განცხადება ხელახლა შემოწმდება.
      </p>
      <ListingForm listing={listing} />
    </Container>
  );
}
