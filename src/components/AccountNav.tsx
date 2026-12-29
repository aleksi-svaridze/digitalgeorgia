"use client";

import { HouseIcon, LayersIcon, ListIcon, MessageCircleIcon, SettingsIcon, ShieldCheckIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use } from "react";
import { CountBadge } from "@/components/CountBadge";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ka";
import { cn } from "@/lib/utils";

type Props = { locale: Locale; admin: Promise<boolean>; pending: Promise<number>; unread: Promise<number>; t: Dictionary["account"] };

/** The user's own section and, for admins, the admin section, with the open page's address. */
function useSections({ locale, admin, pending, unread, t }: Props) {
  const isAdmin = use(admin);
  const pathname = usePathname();
  const mine = {
    title: t.mine,
    count: unread,
    countLabel: t.unread,
    links: [
      { path: "/dashboard", label: t.overview, icon: HouseIcon },
      { path: "/dashboard/listings", label: t.listings, icon: ListIcon },
      { path: "/messages", label: t.messages, short: t.chat, icon: MessageCircleIcon, count: unread, countLabel: t.unread },
      { path: "/dashboard/settings", label: t.settings, icon: SettingsIcon },
    ],
  };
  const adminSection = {
    title: t.admin,
    count: pending,
    countLabel: t.waiting,
    links: [
      { path: "/admin", label: t.review, icon: ShieldCheckIcon, count: pending, countLabel: t.waiting },
      { path: "/admin/listings", label: t.allListings, short: t.listings, icon: LayersIcon },
      { path: "/admin/users", label: t.users, icon: UsersIcon },
    ],
  };
  const sections = isAdmin ? [mine, adminSection] : [mine];

  // The deepest matching address wins: /dashboard/settings also starts with /dashboard.
  const active = sections
    .flatMap(({ links }) => links.map(({ path }) => path))
    .filter((path) => `${pathname}/`.startsWith(`${localePath(locale, path)}/`))
    .sort((a, b) => b.length - a.length)[0];
  const current = sections.find(({ links }) => links.some(({ path }) => path === active)) ?? mine;
  return { sections, current, active };
}

const focusRing = "outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset";

/** The menu beside every personal page on wide screens. */
export function AccountSidebar(props: Props) {
  const { locale, t } = props;
  const { sections, active } = useSections(props);
  return (
    <nav aria-label={t.menu} className="sticky top-24 flex flex-col gap-1 self-start">
      {sections.map(({ title, links }, index) => (
        <div key={title} className={cn("flex flex-col gap-1", index > 0 && "mt-4 border-t pt-4")}>
          {sections.length > 1 && <p className="px-3 pb-1 text-sm text-muted-foreground">{title}</p>}
          {links.map(({ path, label, icon: Icon, count, countLabel }) => (
            <Link
              key={path}
              href={localePath(locale, path)}
              aria-current={path === active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-medium hover:bg-muted aria-[current]:bg-secondary aria-[current]:text-secondary-foreground",
                focusRing,
              )}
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

/** On phones and tablets, moves an admin between their own pages and the admin pages. Nobody else sees it. */
export function AccountSwitch(props: Props) {
  const { locale, t } = props;
  const { sections, current } = useSections(props);
  if (sections.length < 2) return null;
  return (
    <nav aria-label={t.sections} className="flex gap-1 rounded-lg bg-muted p-1">
      {sections.map((section) => (
        <Link
          key={section.title}
          href={localePath(locale, section.links[0].path)}
          aria-current={section === current ? "true" : undefined}
          className={cn(
            "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground aria-[current]:bg-background aria-[current]:text-foreground",
            focusRing,
          )}
        >
          {section.title}
          {section !== current && (
            <Suspense>
              <CountBadge count={section.count} label={section.countLabel} />
            </Suspense>
          )}
        </Link>
      ))}
    </nav>
  );
}

/** On phones and tablets, the open section's pages in a bar that stays at the bottom of the screen. */
export function AccountBar(props: Props) {
  const { locale, t } = props;
  const { current, active } = useSections(props);
  return (
    <nav aria-label={t.menu} className="flex">
      {current.links.map(({ path, label, short, icon: Icon, count, countLabel }: (typeof current.links)[number] & { short?: string }) => (
        <Link
          key={path}
          href={localePath(locale, path)}
          aria-current={path === active ? "page" : undefined}
          className={cn(
            "flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground aria-[current]:text-primary",
            focusRing,
          )}
        >
          <span className="relative">
            <Icon className="size-5" aria-hidden />
            {count && (
              <Suspense>
                <CountBadge count={count} label={countLabel} className="absolute -top-2 left-3" />
              </Suspense>
            )}
          </span>
          <span className="max-w-full truncate px-0.5">{short ?? label}</span>
        </Link>
      ))}
    </nav>
  );
}
