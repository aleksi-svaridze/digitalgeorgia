import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/PagePlaceholder";

export const metadata: Metadata = { title: "ადმინ პანელი" };

export default function AdminPage() {
  return (
    <PagePlaceholder
      title="ადმინ პანელი"
      description="აქ იქნება დასამტკიცებელი განცხადებები."
    />
  );
}
