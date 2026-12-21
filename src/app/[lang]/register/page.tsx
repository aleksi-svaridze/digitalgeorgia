import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { Container } from "@/components/Container";
import { Card, CardContent } from "@/components/ui/card";
import { getI18n, pageMetadata } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/register", i18n.t.auth.register);
}

export default async function RegisterPage() {
  const { locale, t, href } = await getI18n();

  return (
    <div className="bg-muted">
      <Container className="max-w-md py-12 sm:px-4 lg:py-20">
        <Card className="py-8">
          <CardContent className="px-6 sm:px-8">
            <h1 className="text-2xl font-bold">{t.auth.register}</h1>
            <AuthForm mode="register" locale={locale} t={t.auth} />
            <p className="mt-6 text-muted-foreground">
              {t.auth.hasAccount}{" "}
              <Link href={href("/login")} className="font-medium text-primary underline-offset-4 hover:underline">
                {t.auth.toLogin}
              </Link>
            </p>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
