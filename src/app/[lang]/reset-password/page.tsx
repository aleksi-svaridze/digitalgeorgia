import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { PasswordForm } from "@/components/PasswordForm";
import { Card, CardContent } from "@/components/ui/card";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getUserId, RESET_PATH } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, RESET_PATH, i18n.t.auth.newPassword);
}

/** Only for signed-in users: the link in the email signs them in first. */
async function NewPassword() {
  const { locale, t, href } = await getI18n();
  if (!(await getUserId())) redirect(`${href("/forgot-password")}?error=expired`);
  return <PasswordForm mode="update" locale={locale} t={t.auth} />;
}

export default async function ResetPasswordPage() {
  const { t } = await getI18n();

  return (
    <div className="bg-muted">
      <Container className="max-w-md py-12 sm:px-4 lg:py-20">
        <Card className="py-8">
          <CardContent className="px-6 sm:px-8">
            <h1 className="text-2xl font-bold">{t.auth.newPassword}</h1>
            <Suspense fallback={<p className="mt-6 text-muted-foreground">{t.catalogue.loading}</p>}>
              <NewPassword />
            </Suspense>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
