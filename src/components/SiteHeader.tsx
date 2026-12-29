"use client";

import { MenuIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { Suspense, use, useState } from "react";
import { AccountMenu } from "@/components/AccountMenu";
import { Container } from "@/components/Container";
import { LanguageMenu } from "@/components/LanguageMenu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ka";
import type { Account } from "@/lib/account";
import { ASSET_TYPES } from "@/lib/constants";
import { listingsHref } from "@/lib/search";
import { cn } from "@/lib/utils";

type Props = {
  locale: Locale;
  t: Dictionary["header"];
  menu: Dictionary["account"];
  sections: Dictionary["labels"]["sections"];
  account: Promise<Account | null>;
  unread: Promise<number>;
};

export function SiteHeader({ locale, t, menu, sections, account, unread }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const href = (path: string) => localePath(locale, path);

  const sectionLinks = ASSET_TYPES.map((type) => ({ href: href(listingsHref({ type })), label: sections[type] }));

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <Container className="flex h-16 items-center gap-1">
        <Link href={href("/")} className="mr-auto lg:mr-4 py-2.5 font-bold whitespace-nowrap text-primary sm:text-lg">
          Digital Georgia
        </Link>

        <nav aria-label={t.catalogue} className="mr-auto hidden items-center lg:flex">
          {sectionLinks.map((link) => (
            <Link key={link.href} href={link.href} className={cn(buttonVariants({ variant: "ghost" }), "px-2.5")}>
              {link.label}
            </Link>
          ))}
        </nav>
        <LanguageMenu locale={locale} label={t.language} />
        {/* Phones have it in the menu: beside the profile button there is no room. */}
        <div className="max-sm:hidden">
          <ThemeToggle label={t.theme} />
        </div>
        <Suspense fallback={<span className="ml-1 size-10" />}>
          <AccountButton
            account={account}
            guest={
              <>
                <Link href={href("/dashboard/listings/new")} className={cn(buttonVariants(), "ml-1 hidden sm:inline-flex")}>
                  <PlusIcon />
                  {/* Narrow laptops have no room for the word beside the five sections. */}
                  <span className="lg:max-xl:sr-only">{t.add}</span>
                </Link>
                <Link href={href("/login")} className={cn(buttonVariants({ variant: "outline" }), "ml-1 hidden sm:inline-flex")}>{t.login}</Link>
              </>
            }
            render={(user) => (
              <>
                <Link href={href("/dashboard/listings/new")} aria-label={t.addLong} className={cn(buttonVariants(), "ml-1 max-[359px]:hidden max-sm:px-3 lg:max-xl:px-3")}>
                  <PlusIcon />
                  <span className="max-sm:hidden lg:max-xl:hidden">{t.add}</span>
                </Link>
                <AccountMenu locale={locale} {...user} unread={unread} t={menu} />
              </>
            )}
          />
        </Suspense>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={<Button variant="outline" size="icon" className="ml-1 lg:hidden" aria-label={t.menu} />}
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent closeLabel={t.close}>
            <SheetHeader>
              <SheetTitle>{t.menu}</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 overflow-y-auto px-4 pb-4">
              {sectionLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "justify-start px-3")}
                >
                  {link.label}
                </Link>
              ))}
              <Link href={href("/listings")} onClick={close} className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "justify-start px-3")}>
                {t.catalogue}
              </Link>
              <Suspense>
                <AccountButton
                  account={account}
                  guest={
                    <>
                      <Link href={href("/login")} onClick={close} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-4")}>{t.login}</Link>
                      <Link href={href("/dashboard/listings/new")} onClick={close} className={cn(buttonVariants({ size: "lg" }), "mt-2 px-3")}>
                        <PlusIcon />
                        {t.addLong}
                      </Link>
                    </>
                  }
                />
              </Suspense>
              <div className="mt-2 sm:hidden">
                <ThemeToggle label={t.theme} />
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </Container>
    </header>
  );
}

type AccountButtonProps = { account: Promise<Account | null>; guest: React.ReactNode; render?: (account: Account) => React.ReactNode };

/** Add a listing and log in for visitors, add a listing and the profile menu for signed-in users. Streams in, since it depends on the session. */
function AccountButton({ account, guest, render }: AccountButtonProps) {
  const user = use(account);
  return user ? render?.(user) : guest;
}
