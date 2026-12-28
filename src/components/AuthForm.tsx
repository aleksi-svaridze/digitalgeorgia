"use client";

import { MailCheckIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState } from "react";
import { signIn, signInWithGoogle, signUp, type AuthError, type AuthState } from "@/app/[lang]/auth/actions";
import { Field } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ka";

type Props = { mode: "login" | "register"; locale: Locale; t: Dictionary["auth"] };

export function AuthForm({ mode, locale, t }: Props) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? signIn : signUp, {});
  const title = mode === "login" ? t.login : t.register;

  if (state.sent) return <SentNote title={t.sentTitle} text={t.sent} email={state.email} />;

  return (
    <div className="mt-6 grid gap-5">
      <form action={signInWithGoogle}>
        <Hidden locale={locale} />
        <Button type="submit" variant="outline" size="lg" className="w-full">
          <GoogleIcon />
          {t.google}
        </Button>
      </form>

      <p className="flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        {t.or}
      </p>

      <form action={action} className="grid gap-5">
        <Hidden locale={locale} />
        {mode === "register" && (
          <Field id="name" label={t.name}>
            <Input id="name" name="name" autoComplete="name" maxLength={80} defaultValue={state.name} required />
          </Field>
        )}
        <Field id="email" label={t.email}>
          <Input id="email" name="email" type="email" autoComplete="email" defaultValue={state.email} required />
        </Field>
        <Field id="password" label={t.password} hint={mode === "register" ? t.passwordHint : undefined}>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "register" ? 8 : undefined}
            required
          />
        </Field>
        <Suspense>
          <ErrorMessage error={state.error} t={t} />
        </Suspense>
        <Button type="submit" size="lg" disabled={pending}>
          {title}
        </Button>
      </form>
    </div>
  );
}

export function SentNote({ title, text, email }: { title: string; text: string; email?: string }) {
  return (
    <div role="status" className="mt-6 grid gap-3">
      <MailCheckIcon className="size-8 text-primary" aria-hidden />
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="leading-relaxed text-muted-foreground">
        {text} <strong className="font-medium break-all text-foreground">{email}</strong>
      </p>
    </div>
  );
}

/** The language and the page to return to after login, which the proxy put in the address. */
function Hidden({ locale }: { locale: Locale }) {
  return (
    <>
      <input type="hidden" name="locale" value={locale} />
      <Suspense>
        <NextInput />
      </Suspense>
    </>
  );
}

function NextInput() {
  const next = useSearchParams().get("next");
  return next ? <input type="hidden" name="next" value={next} /> : null;
}

/** The action's error, or the one the callback put in the address. */
export function ErrorMessage({ error, t }: { error?: AuthError; t: Dictionary["auth"] }) {
  const fromUrl = useSearchParams().get("error");
  const key = error ?? (fromUrl === "link" || fromUrl === "failed" || fromUrl === "expired" ? fromUrl : undefined);
  if (!key) return null;
  return (
    <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm leading-relaxed text-destructive">
      {t.errors[key]}
    </p>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}
