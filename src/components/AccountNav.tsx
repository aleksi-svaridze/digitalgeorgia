"use client";

import { LayersIcon, ListIcon, MessageCircleIcon, SettingsIcon, ShieldCheckIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use, useEffect, useRef } from "react";
import { CountBadge } from "@/components/CountBadge";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ka";
import { cn } from "@/lib/utils";

type Props = { locale: Locale; admin: Promise<boolean>; pending: Promise<number>; unread: Promise<number>; t: Dictionary["account"] };

/** The menu beside every personal page; on phones, a row above it that scrolls sideways. */
export function AccountNav({ locale, admin, pending, unread, t }: Props) {
  const isAdmin = use(admin);
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  const mine = [
    { path: "/dashboard", label: t.listings, icon: ListIcon },
    { path: "/messages", label: t.messages, icon: MessageCircleIcon, count: unread, countLabel: t.unread },
    { path: "/dashboard/settings", label: t.settings, icon: SettingsIcon },
  ];
  const groups = isAdmin
    ? [
        {
          title: t.admin,
          links: [
            { path: "/admin", label: t.review, icon: ShieldCheckIcon, count: pending, countLabel: t.waiting },
            { path: "/admin/listings", label: t.allListings, icon: LayersIcon },
            { path: "/admin/users", label: t.users, icon: UsersIcon },
          ],
        },
        { title: t.mine, links: mine },
      ]
    : [{ title: undefined, links: mine }];

  // The deepest matching address wins: /dashboard/settings also starts with /dashboard.
  const active = groups
    .flatMap(({ links }) => links.map(({ path }) => path))
    .filter((path) => `${pathname}/`.startsWith(`${localePath(locale, path)}/`))
    .sort((a, b) => b.length - a.length)[0];

  // Keeps the open page's link in view in the sideways row.
  useEffect(() => {
    const link = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (nav.current && link) nav.current.scrollLeft = link.offsetLeft - 16;
  }, [active]);

  return (
    <nav
      ref={nav}
      aria-label={t.menu}
      className="relative flex gap-1 overflow-x-auto [scrollbar-width:none] max-lg:-mx-4 max-lg:border-b max-lg:px-4 max-lg:pb-2 lg:sticky lg:top-24 lg:flex-col lg:self-start"
    >
      {groups.map(({ title, links }, index) => (
        <div key={index} className={cn("flex gap-1 lg:flex-col", index > 0 && "lg:mt-4 lg:border-t lg:pt-4")}>
          {title && <p className="px-3 pb-1 text-sm text-muted-foreground max-lg:sr-only">{title}</p>}
          {links.map(({ path, label, icon: Icon, count, countLabel }) => (
            <Link
              key={path}
              href={localePath(locale, path)}
              aria-current={path === active ? "page" : undefined}
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-medium whitespace-nowrap outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset aria-[current]:bg-secondary aria-[current]:text-secondary-foreground"
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {label}
              {count && (
                <Suspense>
                  <CountBadge count={count} label={countLabel} className="ml-auto" />
                </Suspense>
              )}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
