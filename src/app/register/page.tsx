import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/PagePlaceholder";

export const metadata: Metadata = { title: "რეგისტრაცია" };

export default function RegisterPage() {
  return (
    <PagePlaceholder
      title="რეგისტრაცია"
      description="აქ იქნება რეგისტრაციის ფორმა."
    />
  );
}
