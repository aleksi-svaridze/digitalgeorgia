import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { Container } from "@/components/Container";
import { Card, CardContent } from "@/components/ui/card";
import { getI18n, pageMetadata } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/login", i18n.t.auth.login);
}

export default async function LoginPage() {
  const { locale, t, href } = await getI18n();

  return (
    <div className="bg-muted">
      <Container className="max-w-md py-12 sm:px-4 lg:py-20">
        <Card className="py-8">
          <CardContent className="px-6 sm:px-8">
            <h1 className="text-2xl font-bold">{t.auth.login}</h1>
            <AuthForm mode="login" locale={locale} t={t.auth} />
            <p className="mt-6">
              <Link href={href("/forgot-password")} className="font-medium text-primary underline-offset-4 hover:underline">
                {t.auth.forgot}
              </Link>
            </p>
            <p className="mt-3 text-muted-foreground">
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
