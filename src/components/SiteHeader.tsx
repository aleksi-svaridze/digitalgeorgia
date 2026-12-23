"use client";

import { MenuIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { Suspense, use, useState } from "react";
import { signOut } from "@/app/[lang]/auth/actions";
import { Container } from "@/components/Container";
import { LanguageMenu } from "@/components/LanguageMenu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ka";
import { ASSET_TYPES } from "@/lib/constants";
import { listingsHref } from "@/lib/search";
import { cn } from "@/lib/utils";

type Props = { locale: Locale; t: Dictionary["header"]; sections: Dictionary["labels"]["sections"]; signedIn: Promise<boolean>; unread: Promise<number> };

export function SiteHeader({ locale, t, sections, signedIn, unread }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const href = (path: string) => localePath(locale, path);

  const links = [
    { href: href("/listings"), label: t.catalogue },
    { href: href("/messages"), label: t.messages, badge: <Suspense><Unread count={unread} label={t.unread} /></Suspense> },
    { href: href("/dashboard"), label: t.dashboard },
  ];

  const sectionLinks = ASSET_TYPES.map((type) => ({ href: href(listingsHref({ type })), label: sections[type] }));

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <Container className="flex h-16 items-center gap-1">
        <Link href={href("/")} className="mr-auto py-2.5 font-bold whitespace-nowrap text-primary sm:text-lg">
          Digital Georgia
        </Link>

        <nav className="hidden items-center lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={buttonVariants({ variant: "ghost" })}>
              {link.label}
              {link.badge}
            </Link>
          ))}
        </nav>
        <LanguageMenu locale={locale} label={t.language} />
        <ThemeToggle label={t.theme} />
        <Suspense>
          <Account
            locale={locale}
            t={t}
            signedIn={signedIn}
            className={cn(buttonVariants({ variant: "outline" }), "ml-1 hidden lg:inline-flex")}
          />
        </Suspense>
        <Link href={href("/dashboard/listings/new")} className={cn(buttonVariants(), "ml-1 hidden sm:inline-flex")}>
          <PlusIcon />
          {t.add}
        </Link>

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
              <hr className="my-2" />
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "justify-start px-3")}
                >
                  {link.label}
                  {link.badge}
                </Link>
              ))}
              <Suspense>
                <Account
                  locale={locale}
                  t={t}
                  signedIn={signedIn}
                  onClick={close}
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-4")}
                />
              </Suspense>
              <Link href={href("/dashboard/listings/new")} onClick={close} className={cn(buttonVariants({ size: "lg" }), "mt-2 px-3")}>
                <PlusIcon />
                {t.addLong}
              </Link>
            </nav>
          </SheetContent>
        </Sheet>
      </Container>
      <Container className="hidden lg:block">
        <nav aria-label={t.catalogue} className="-mx-2.5 flex pb-2">
          {sectionLinks.map((link) => (
            <Link key={link.href} href={link.href} className={buttonVariants({ variant: "ghost", size: "sm" })}>
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}

/** How many conversations have unread messages. */
function Unread({ count, label }: { count: Promise<number>; label: string }) {
  const value = use(count);
  if (value === 0) return null;
  return (
    <Badge>
      {value}
      <span className="sr-only">{label}</span>
    </Badge>
  );
}

type AccountProps = Omit<Props, "unread" | "sections"> & { className: string; onClick?: () => void };

/** Log in for visitors, log out for signed-in users. Streams in, since it depends on the session. */
function Account({ locale, t, signedIn, className, onClick }: AccountProps) {
  if (!use(signedIn)) {
    return (
      <Link href={localePath(locale, "/login")} onClick={onClick} className={className}>
        {t.login}
      </Link>
    );
  }
  return (
    <form action={signOut} className="contents">
      <input type="hidden" name="locale" value={locale} />
      <button type="submit" className={className}>
        {t.logout}
      </button>
    </form>
  );
}
