"use client";

import { CircleCheckIcon, EllipsisIcon, Trash2Icon } from "lucide-react";
import { startTransition, useActionState } from "react";
import { deleteListing, markSold } from "@/app/[lang]/(account)/dashboard/actions";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ka";

type Props = { id: string; title: string; canSell: boolean; locale: Locale; t: Dictionary["dashboard"]; failed: string };

/** The rarer actions on a listing. Both ask first, since neither can be undone. */
export function ListingMenu({ id, title, canSell, locale, t, failed }: Props) {
  const [sold, sell, selling] = useActionState(markSold.bind(null, id), {});
  const [deleted, remove, removing] = useActionState(deleteListing.bind(null, id), {});

  function run(action: (form: FormData) => void, question: string) {
    if (!confirm(question)) return;
    const form = new FormData();
    form.set("locale", locale);
    startTransition(() => action(form));
  }

  const item = "min-h-11 cursor-pointer gap-2.5 px-3 text-base";
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon" disabled={selling || removing} aria-label={`${t.more}: ${title}`} />}
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          {canSell && (
            <DropdownMenuItem className={item} onClick={() => run(sell, t.soldConfirm)}>
              <CircleCheckIcon aria-hidden />
              {t.sold}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem variant="destructive" className={item} onClick={() => run(remove, t.deleteConfirm)}>
            <Trash2Icon aria-hidden />
            {t.delete}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {(sold.error || deleted.error) && <p role="alert" className="basis-full text-sm text-destructive">{failed}</p>}
    </>
  );
}
