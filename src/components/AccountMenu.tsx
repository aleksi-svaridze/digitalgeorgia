"use client";

import { HouseIcon, ListIcon, LogOutIcon, MessageCircleIcon, SettingsIcon, ShieldCheckIcon } from "lucide-react";
import Link from "next/link";
import { startTransition, Suspense } from "react";
import { signOut } from "@/app/[lang]/auth/actions";
import { CountBadge } from "@/components/CountBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ka";

type Props = { locale: Locale; name: string; admin: boolean; unread: Promise<number>; t: Dictionary["account"] };

/** The signed-in user's button in the header with everything personal behind it. */
export function AccountMenu({ locale, name, admin, unread, t }: Props) {
  const links = [
    { path: "/dashboard", label: t.overview, icon: HouseIcon },
    { path: "/dashboard/listings", label: t.listings, icon: ListIcon },
    { path: "/messages", label: t.messages, icon: MessageCircleIcon, badge: true },
    { path: "/dashboard/settings", label: t.settings, icon: SettingsIcon },
    ...(admin ? [{ path: "/admin", label: t.adminPanel, icon: ShieldCheckIcon }] : []),
  ];
  const item = "min-h-11 cursor-pointer gap-2.5 px-3 text-base";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="relative ml-1 rounded-full" aria-label={t.menu} />}>
        <Avatar className="size-9">
          <AvatarFallback className="bg-brand font-semibold text-white">{[...name][0]}</AvatarFallback>
        </Avatar>
        <Suspense>
          <CountBadge count={unread} label={t.unread} className="absolute -top-0.5 -right-0.5" />
        </Suspense>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <p className="truncate px-3 py-2 font-semibold">{name}</p>
        <DropdownMenuSeparator />
        {links.map(({ path, label, icon: Icon, badge }) => (
          <DropdownMenuItem key={path} className={item} render={<Link href={localePath(locale, path)} />}>
            <Icon aria-hidden />
            {label}
            {badge && (
              <Suspense>
                <CountBadge count={unread} label={t.unread} className="ml-auto" />
              </Suspense>
            )}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className={item}
          onClick={() => {
            const form = new FormData();
            form.set("locale", locale);
            startTransition(() => signOut(form));
          }}
        >
          <LogOutIcon aria-hidden />
          {t.logout}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
