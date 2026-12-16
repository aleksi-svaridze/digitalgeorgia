import type { Metadata } from "next";
import { Noto_Sans_Georgian } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { IS_DEMO } from "@/lib/demo";
import { cn } from "@/lib/utils";
import "./globals.css";

const notoSansGeorgian = Noto_Sans_Georgian({
  variable: "--font-sans",
  subsets: ["georgian", "latin"],
});

export const metadata: Metadata = {
  title: { default: "Digital Georgia", template: "%s | Digital Georgia" },
  description: "ქართული ვებსაიტებისა და მობილური აპლიკაციების მარკეტპლეისი",
  robots: IS_DEMO ? { index: false } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ka" className={cn("h-full font-sans antialiased", notoSansGeorgian.variable)}>
      <body className="flex min-h-full flex-col">
        {IS_DEMO && (
          <p className="bg-secondary px-4 py-2 text-center text-sm text-secondary-foreground">
            საჩვენებელი ვერსია: განცხადებები და მიმოწერები გამოგონილია.
          </p>
        )}
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
