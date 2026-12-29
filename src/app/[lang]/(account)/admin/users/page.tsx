import type { Metadata } from "next";
import { Suspense } from "react";
import { BlockButton } from "@/components/BlockButton";
import { Badge } from "@/components/ui/badge";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getUserId } from "@/lib/auth";
import { getUsers, requireAdmin } from "@/lib/review";

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await getI18n();
  return pageMetadata(i18n, "/admin/users", i18n.t.account.users);
}

async function Users() {
  await requireAdmin();
  const { t, formatDate, formatNumber } = await getI18n();
  const [{ users, total, blocked }, adminId] = await Promise.all([getUsers(), getUserId()]);

  return (
    <>
      <p className="mt-1 text-muted-foreground">{t.admin.total} {formatNumber(total)}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-muted-foreground">
            <tr>
              <th scope="col" className="py-3 pr-4 font-medium">{t.auth.name}</th>
              <th scope="col" className="py-3 pr-4 font-medium max-sm:hidden">{t.admin.registered}</th>
              <th scope="col" className="py-3 text-right font-medium max-sm:hidden">{t.admin.listings}</th>
              <th scope="col" className="py-3 pl-4"><span className="sr-only">{t.admin.block}</span></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map(({ id, name, created_at, listings }) => (
              <tr key={id}>
                <td className="py-3 pr-4 font-medium wrap-anywhere">
                  {name}
                  {blocked.has(id) && <Badge variant="destructive" className="ml-2">{t.admin.blocked}</Badge>}
                  <span className="block font-normal text-muted-foreground sm:hidden">{formatDate(created_at)}</span>
                  <span className="block font-normal text-muted-foreground sm:hidden">{t.admin.listings}: {formatNumber(listings[0]?.count ?? 0)}</span>
                </td>
                <td className="py-3 pr-4 max-sm:hidden">{formatDate(created_at)}</td>
                <td className="py-3 text-right tabular-nums max-sm:hidden">{formatNumber(listings[0]?.count ?? 0)}</td>
                <td className="py-2 pl-4 text-right">
                  {id !== adminId && <BlockButton id={id} name={name} blocked={blocked.has(id)} t={t.admin} failed={t.form.failed} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default async function UsersPage() {
  const { t } = await getI18n();
  return (
    <>
      <h1 className="text-2xl font-bold">{t.account.users}</h1>
      <Suspense fallback={<p className="mt-6 min-h-screen text-muted-foreground">{t.catalogue.loading}</p>}>
        <Users />
      </Suspense>
    </>
  );
}
