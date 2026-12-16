import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/PagePlaceholder";

export const metadata: Metadata = { title: "კაბინეტი" };

export default function DashboardPage() {
  return (
    <PagePlaceholder
      title="კაბინეტი"
      description="აქ იქნება მომხმარებლის განცხადებები და მათი სტატუსები."
    />
  );
}
