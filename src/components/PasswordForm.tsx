"use client";

import { Suspense, useActionState } from "react";
import { requestPasswordReset, updatePassword, type AuthState } from "@/app/[lang]/auth/actions";
import { ErrorMessage, SentNote } from "@/components/AuthForm";
import { Field } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ka";

type Props = { mode: "request" | "update"; locale: Locale; t: Dictionary["auth"] };

/** Asks for the reset email, or for the new password after its link was opened. */
export function PasswordForm({ mode, locale, t }: Props) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "request" ? requestPasswordReset : updatePassword, {});
  if (state.sent) return <SentNote title={t.sentTitle} text={t.resetSent} email={state.email} />;

  return (
    <form action={action} className="mt-6 grid gap-5">
      <input type="hidden" name="locale" value={locale} />
      {mode === "request" ? (
        <Field id="email" label={t.email} hint={t.resetHint}>
          <Input id="email" name="email" type="email" autoComplete="email" defaultValue={state.email} required />
        </Field>
      ) : (
        <Field id="password" label={t.newPassword} hint={t.passwordHint}>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </Field>
      )}
      <Suspense>
        <ErrorMessage error={state.error} t={t} />
      </Suspense>
      <Button type="submit" size="lg" disabled={pending}>
        {mode === "request" ? t.resetSend : t.changePassword}
      </Button>
    </form>
  );
}
