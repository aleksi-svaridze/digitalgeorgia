import { Container } from "@/components/Container";
import { getI18n } from "@/i18n/server";

export default async function MessagesLayout({ children }: LayoutProps<"/[lang]/messages">) {
  const { t } = await getI18n();
  return (
    <Container className="py-8">
      <h1 className="text-3xl font-bold">{t.chat.title}</h1>
      {children}
    </Container>
  );
}
