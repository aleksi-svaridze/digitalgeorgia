"use client";

import { useActionState } from "react";
import type { ListingState } from "@/app/[lang]/dashboard/actions";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";

type Props = {
  action: (state: ListingState, form: FormData) => Promise<ListingState>;
  locale: Locale;
  /** Asked before the action runs. */
  question: string;
  failed: string;
  variant: "outline" | "destructive";
  "aria-label": string;
  children: React.ReactNode;
};

/** A button that runs a listing action after the user confirms it. */
export function ConfirmAction({ action, locale, question, failed, children, ...button }: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!confirm(question)) event.preventDefault();
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <Button type="submit" disabled={pending} {...button}>
        {children}
      </Button>
      {state.error && <p role="alert" className="mt-2 text-sm text-destructive">{failed}</p>}
    </form>
  );
}
