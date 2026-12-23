import { getI18n } from "@/i18n/server";

export default async function MessagesLayout({ children }: LayoutProps<"/[lang]/messages">) {
  const { t } = await getI18n();
  return (
    <>
      <h1 className="text-2xl font-bold">{t.chat.title}</h1>
      {children}
    </>
  );
}
