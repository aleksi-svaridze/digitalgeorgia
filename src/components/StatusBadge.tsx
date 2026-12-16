import { Badge } from "@/components/ui/badge";
import { LISTING_STATUS_LABELS, type ListingStatus } from "@/lib/constants";

const variants = {
  pending: "outline",
  approved: "secondary",
  rejected: "destructive",
  sold: "default",
} as const;

export function StatusBadge({ status }: { status: ListingStatus }) {
  return (
    <Badge variant={variants[status]} className="h-7 px-3">
      {LISTING_STATUS_LABELS[status]}
    </Badge>
  );
}
