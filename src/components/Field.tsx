import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Props = { id: string; label: string; hint?: string; className?: string; children: React.ReactNode };

export function Field({ id, label, hint, className, children }: Props) {
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
