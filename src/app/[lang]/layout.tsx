import type { Metadata } from "next";
import { Noto_Sans, Noto_Sans_Georgian } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { LOCALES } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getAccount } from "@/lib/account";
import { getUnreadCount } from "@/lib/chat";
import { THEME_SCRIPT } from "@/lib/theme";
import { cn } from "@/lib/utils";
import "../globals.css";

const georgian = Noto_Sans_Georgian({ variable: "--font-georgian", subsets: ["georgian"] });
// The Georgian family has no Cyrillic letters.
const latin = Noto_Sans({ variable: "--font-latin", subsets: ["latin", "latin-ext", "cyrillic"] });

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    metadataBase: new URL("https://www.digitalgeorgia.shop"),
    title: { default: "Digital Georgia", template: "%s | Digital Georgia" },
    description: t.site.description,
    // Asks search engines to stay away until the launch; remove this line then.
    robots: { index: false },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const { locale, t } = await getI18n();

  return (
    // The theme script changes the class before React starts.
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn("h-full font-sans antialiased", latin.variable, georgian.variable)}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        {/* Remove at the launch, together with the robots line above. */}
        <p role="note" className="bg-primary px-4 py-1.5 text-center text-sm font-medium text-primary-foreground">{t.site.testMode}</p>
        {/* Not awaited: the header streams in the account button, the rest of the page does not wait. */}
        <SiteHeader locale={locale} t={t.header} menu={t.account} sections={t.labels.sections} account={getAccount()} unread={getUnreadCount()} />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
