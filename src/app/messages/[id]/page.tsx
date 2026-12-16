import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/PagePlaceholder";

export const metadata: Metadata = { title: "მიმოწერა" };

export default function ConversationPage() {
  return (
    <PagePlaceholder
      title="მიმოწერა"
      description="აქ იქნება მყიდველისა და გამყიდველის ჩატი."
    />
  );
}
