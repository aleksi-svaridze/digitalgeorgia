import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/PagePlaceholder";

export const metadata: Metadata = { title: "განცხადების დამატება" };

export default function NewListingPage() {
  return (
    <PagePlaceholder
      title="განცხადების დამატება"
      description="აქ იქნება ფორმა, რომელიც აქტივის ტიპის მიხედვით იცვლება."
    />
  );
}
