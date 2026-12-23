"use client";

import { startTransition, useActionState } from "react";
import { saveName } from "@/app/[lang]/(account)/dashboard/settings/actions";
import { Field } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ka";

type Props = { name: string; locale: Locale; t: Dictionary["settings"]; failed: string };

export function NameForm({ name, locale, t, failed }: Props) {
  const [{ result }, save, pending] = useActionState(saveName, {});

  return (
    <form
      className="mt-6 grid max-w-md justify-items-start gap-4"
      // Not "action": React would then empty the field after a failed attempt.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => save(form));
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <Field id="name" label={t.name} hint={t.nameHint} className="w-full">
        <Input id="name" name="name" defaultValue={name} required maxLength={80} autoComplete="name" />
      </Field>
      <Button type="submit" disabled={pending}>{t.save}</Button>
      <p role="status" className="text-sm empty:hidden">{!pending && result === "saved" && t.saved}</p>
      {!pending && result === "failed" && <p role="alert" className="text-sm text-destructive">{failed}</p>}
    </form>
  );
}
