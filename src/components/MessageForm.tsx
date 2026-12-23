"use client";

import { SendIcon } from "lucide-react";
import { useState, useTransition } from "react";
import type { SendResult } from "@/app/[lang]/(account)/messages/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Locale } from "@/i18n/config";

type Props = {
  send: (form: FormData) => Promise<SendResult>;
  locale: Locale;
  t: { message: string; send: string };
  failed: string;
};

export function MessageForm({ send, locale, t, failed }: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);

  return (
    <form
      className="border-t p-4"
      // Not "action": React would then empty the field even when sending failed.
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        startTransition(async () => {
          const result = await send(data);
          setError(Boolean(result?.failed));
          if (!result?.failed) form.reset();
        });
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <div className="flex gap-2">
        <Input name="body" aria-label={t.message} placeholder={t.message} maxLength={2000} autoComplete="off" readOnly={pending} required />
        <Button type="submit" size="icon" className="size-11" disabled={pending} aria-label={t.send}>
          <SendIcon />
        </Button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{failed}</p>}
    </form>
  );
}
