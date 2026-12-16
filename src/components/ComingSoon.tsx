/** Explains why a control on a demo page is disabled. */
export function ComingSoon({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} className="rounded-lg bg-secondary px-4 py-3 text-sm leading-relaxed text-secondary-foreground">
      {children}
    </p>
  );
}
