"use client";

import { startTransition, useActionState } from "react";
import { setBlocked } from "@/app/[lang]/(account)/admin/actions";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/dictionaries/ka";

type Props = { id: string; name: string; blocked: boolean; t: Dictionary["admin"]; failed: string };

/** Blocks or unblocks a user. */
export function BlockButton({ id, name, blocked, t, failed }: Props) {
  const [{ error }, run, pending] = useActionState(setBlocked.bind(null, id, !blocked), {});
  const label = blocked ? t.unblock : t.block;
  return (
    <>
      <Button
        variant="outline"
        disabled={pending}
        aria-label={`${label}: ${name}`}
        onClick={() => {
          if (blocked || confirm(t.blockConfirm)) startTransition(run);
        }}
      >
        {label}
      </Button>
      {error && <p role="alert" className="mt-1 text-destructive">{failed}</p>}
    </>
  );
}
