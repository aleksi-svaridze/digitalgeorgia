import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "@/components/ComingSoon";
import { Container } from "@/components/Container";
import { Field } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getI18n, pageMetadata } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/login", i18n.t.auth.login);
}

export default async function LoginPage() {
  const { t, href } = await getI18n();

  return (
    <div className="bg-muted">
      <Container className="max-w-md py-12 sm:px-4 lg:py-20">
        <Card className="py-8">
          <CardContent className="px-6 sm:px-8">
            <h1 className="text-2xl font-bold">{t.auth.login}</h1>
            {/* Submitting is enabled together with Supabase Auth (stage 1). */}
            <form className="mt-6 grid gap-5">
              <Field id="email" label={t.auth.email}>
                <Input id="email" name="email" type="email" autoComplete="email" required />
              </Field>
              <Field id="password" label={t.auth.password}>
                <Input id="password" name="password" type="password" autoComplete="current-password" required />
              </Field>
              <Button type="button" size="lg" disabled aria-describedby="auth-note">
                {t.auth.login}
              </Button>
              <ComingSoon id="auth-note">{t.auth.loginSoon}</ComingSoon>
            </form>
            <p className="mt-6 text-muted-foreground">
              {t.auth.noAccount}{" "}
              <Link href={href("/register")} className="font-medium text-primary underline-offset-4 hover:underline">
                {t.auth.toRegister}
              </Link>
            </p>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
