import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "@/components/ComingSoon";
import { Container } from "@/components/Container";
import { Field } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = { title: "შესვლა" };

export default function LoginPage() {
  return (
    <div className="bg-muted">
      <Container className="max-w-md py-12 sm:px-4 lg:py-20">
        <Card className="py-8">
          <CardContent className="px-6 sm:px-8">
            <h1 className="text-2xl font-bold">შესვლა</h1>
            {/* Submitting is enabled together with Supabase Auth (stage 1). */}
            <form className="mt-6 grid gap-5">
              <Field id="email" label="ელფოსტა">
                <Input id="email" name="email" type="email" autoComplete="email" required />
              </Field>
              <Field id="password" label="პაროლი">
                <Input id="password" name="password" type="password" autoComplete="current-password" required />
              </Field>
              <Button type="button" size="lg" disabled aria-describedby="auth-note">
                შესვლა
              </Button>
              <ComingSoon id="auth-note">შესვლა მალე ჩაირთვება.</ComingSoon>
            </form>
            <p className="mt-6 text-muted-foreground">
              ანგარიში არ გაქვთ?{" "}
              <Link href="/register" className="font-medium text-primary underline-offset-4 hover:underline">
                დარეგისტრირდით
              </Link>
            </p>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
