import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/PagePlaceholder";

export const metadata: Metadata = { title: "განცხადება" };

export default function ListingPage() {
  return (
    <PagePlaceholder
      title="განცხადება"
      description="აქ იქნება პროექტის დეტალები და გამყიდველთან მიწერის ღილაკი."
    />
  );
}
