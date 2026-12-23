"use client";

import { startTransition, useActionState } from "react";
import { reviewListing } from "@/app/[lang]/(account)/admin/actions";
import { Field } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Dictionary } from "@/i18n/dictionaries/ka";

type Props = { id: string; updatedAt: string; title: string; t: Dictionary["admin"]; failed: string };

/** Approves a listing, or rejects it with a reason the seller will see. */
export function ReviewForm({ id, updatedAt, title, t, failed }: Props) {
  const [{ error }, review, pending] = useActionState(reviewListing.bind(null, id, updatedAt), {});
  const reasonId = `reason-${id}`;

  return (
    <form
      className="mt-6 grid max-w-prose gap-4"
      // Not "action": React would then empty the reason after a failed attempt.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
        startTransition(() => review(form));
      }}
    >
      <Field id={reasonId} label={t.reason} hint={t.reasonHint}>
        <Textarea id={reasonId} name="reason" maxLength={1000} aria-invalid={error === "reasonMissing" || undefined} />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error === "failed" ? failed : t[error]}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" name="decision" value="approve" disabled={pending} aria-label={`${t.approve}: ${title}`}>
          {t.approve}
        </Button>
        <Button type="submit" name="decision" value="reject" variant="outline" disabled={pending} aria-label={`${t.reject}: ${title}`}>
          {t.reject}
        </Button>
      </div>
    </form>
  );
}
