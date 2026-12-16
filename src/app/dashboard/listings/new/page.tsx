import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { ListingForm } from "@/components/ListingForm";

export const metadata: Metadata = { title: "განცხადების დამატება" };

export default function NewListingPage() {
  return (
    <Container className="max-w-3xl py-10">
      <h1 className="text-3xl font-bold">განცხადების დამატება</h1>
      <p className="mt-3 mb-10 text-muted-foreground">
        გამოქვეყნებამდე განცხადებას ადმინისტრატორი შეამოწმებს.
      </p>
      <ListingForm />
    </Container>
  );
}
