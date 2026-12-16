import Link from "next/link";
import { Container } from "@/components/Container";
import { buttonVariants } from "@/components/ui/button";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { t, href } = await getI18n();

  return (
    <Container className="py-24 text-center">
      <h1 className="text-3xl font-bold">{t.notFound.title}</h1>
      <p className="mt-3 mb-8 text-muted-foreground">
        {t.notFound.text}
      </p>
      <Link href={href("/listings")} className={buttonVariants({ size: "lg" })}>
        {t.notFound.action}
      </Link>
    </Container>
  );
}
