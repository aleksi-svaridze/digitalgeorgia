import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/PagePlaceholder";

export const metadata: Metadata = { title: "შეტყობინებები" };

export default function MessagesPage() {
  return (
    <PagePlaceholder
      title="შეტყობინებები"
      description="აქ იქნება მომხმარებლის მიმოწერების სია."
    />
  );
}
