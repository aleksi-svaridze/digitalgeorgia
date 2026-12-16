import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/PagePlaceholder";

export const metadata: Metadata = { title: "განცხადების რედაქტირება" };

export default function EditListingPage() {
  return (
    <PagePlaceholder
      title="განცხადების რედაქტირება"
      description="აქ იქნება არსებული განცხადების რედაქტირების ფორმა."
    />
  );
}
