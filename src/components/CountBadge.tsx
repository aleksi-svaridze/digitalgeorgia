"use client";

import { use } from "react";
import { Badge } from "@/components/ui/badge";

/** A number that streams in, or nothing when it is zero. */
export function CountBadge({ count, label, className }: { count: Promise<number>; label: string; className?: string }) {
  const value = use(count);
  if (value === 0) return null;
  return (
    <Badge className={className}>
      {value}
      <span className="sr-only">{label}</span>
    </Badge>
  );
}
