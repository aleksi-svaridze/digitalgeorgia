import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { PasswordForm } from "@/components/PasswordForm";
import { Card, CardContent } from "@/components/ui/card";
import { getI18n, pageMetadata } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/forgot-password", i18n.t.auth.resetTitle);
}

export default async function ForgotPasswordPage() {
  const { locale, t, href } = await getI18n();

  return (
    <div className="bg-muted">
      <Container className="max-w-md py-12 sm:px-4 lg:py-20">
        <Card className="py-8">
          <CardContent className="px-6 sm:px-8">
            <h1 className="text-2xl font-bold">{t.auth.resetTitle}</h1>
            <PasswordForm mode="request" locale={locale} t={t.auth} />
            <p className="mt-6">
              <Link href={href("/login")} className="font-medium text-primary underline-offset-4 hover:underline">
                {t.auth.login}
              </Link>
            </p>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
