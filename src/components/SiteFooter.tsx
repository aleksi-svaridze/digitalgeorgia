import Link from "next/link";
import { Container } from "@/components/Container";
import { getI18n } from "@/i18n/server";
import { ASSET_TYPES } from "@/lib/constants";
import { listingsHref } from "@/lib/search";

export async function SiteFooter() {
  const { t, href } = await getI18n();
  const groups = [
    {
      title: t.footer.buy,
      links: ASSET_TYPES.map((type) => ({ href: listingsHref({ type }), label: t.labels.sections[type] })),
    },
    {
      title: t.footer.sell,
      links: [
        { href: "/dashboard/listings/new", label: t.header.addLong },
        { href: "/dashboard/listings", label: t.dashboard.myListings },
      ],
    },
    {
      title: t.footer.account,
      links: [
        { href: "/login", label: t.header.login },
        { href: "/register", label: t.auth.register },
      ],
    },
  ];

  return (
    <footer className="bg-[#2a0c17] dark:border-t text-white">
      <Container className="grid gap-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <p className="text-lg font-bold">Digital Georgia</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/75">
            {t.footer.about}
          </p>
        </div>
        {groups.map(({ title, links }) => (
          <div key={title}>
            <p className="font-semibold">{title}</p>
            <ul className="mt-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={href(link.href)} className="inline-block py-1.5 text-sm max-lg:block max-lg:py-3 text-white/75 hover:text-white hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
    </footer>
  );
}
