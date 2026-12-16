import { Badge } from "@/components/ui/badge";
import { getI18n } from "@/i18n/server";
import type { ListingStatus } from "@/lib/constants";

const variants = {
  pending: "outline",
  approved: "secondary",
  rejected: "destructive",
  sold: "default",
} as const;

export async function StatusBadge({ status }: { status: ListingStatus }) {
  const { t } = await getI18n();

  return (
    <Badge variant={variants[status]} className="h-7 px-3">
      {t.labels.statuses[status]}
    </Badge>
  );
}
