"use client";

import { MenuIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Container } from "@/components/Container";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const links = [
  { href: "/listings", label: "კატალოგი" },
  { href: "/messages", label: "შეტყობინებები" },
  { href: "/dashboard", label: "კაბინეტი" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <Container className="flex h-16 items-center gap-2">
        <Link href="/" className="mr-auto text-lg font-bold text-primary">
          Digital Georgia
        </Link>

        <nav className="hidden items-center md:flex">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className={buttonVariants({ variant: "ghost" })}>
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/login" className={cn(buttonVariants({ variant: "outline" }), "hidden md:inline-flex")}>
          შესვლა
        </Link>
        <Link href="/dashboard/listings/new" className={cn(buttonVariants(), "hidden sm:inline-flex")}>
          <PlusIcon />
          განცხადება
        </Link>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={<Button variant="outline" size="icon" className="md:hidden" aria-label="მენიუ" />}
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>მენიუ</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4">
              {links.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "justify-start px-3")}
                >
                  {label}
                </Link>
              ))}
              <Link href="/login" onClick={close} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-4")}>
                შესვლა
              </Link>
              <Link href="/dashboard/listings/new" onClick={close} className={cn(buttonVariants({ size: "lg" }), "mt-2")}>
                <PlusIcon />
                განცხადების დამატება
              </Link>
            </nav>
          </SheetContent>
        </Sheet>
      </Container>
    </header>
  );
}
