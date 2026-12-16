import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/PagePlaceholder";

export const metadata: Metadata = { title: "შესვლა" };

export default function LoginPage() {
  return (
    <PagePlaceholder
      title="შესვლა"
      description="აქ იქნება ელფოსტითა და პაროლით შესვლის ფორმა."
    />
  );
}
