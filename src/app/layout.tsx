import type { Metadata } from "next";
import { Noto_Sans_Georgian } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const notoSansGeorgian = Noto_Sans_Georgian({
  variable: "--font-noto-georgian",
  subsets: ["georgian", "latin"],
});

export const metadata: Metadata = {
  title: { default: "Digital Georgia", template: "%s | Digital Georgia" },
  description: "ქართული ვებსაიტებისა და მობილური აპლიკაციების მარკეტპლეისი",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ka" className={`${notoSansGeorgian.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
