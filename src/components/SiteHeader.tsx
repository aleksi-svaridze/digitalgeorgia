import Link from "next/link";

const links = [
  { href: "/listings", label: "კატალოგი" },
  { href: "/dashboard/listings/new", label: "განცხადების დამატება" },
  { href: "/messages", label: "შეტყობინებები" },
  { href: "/dashboard", label: "კაბინეტი" },
  { href: "/login", label: "შესვლა" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-foreground/10">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
        <Link href="/" className="mr-auto font-semibold">
          Digital Georgia
        </Link>
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="text-sm hover:underline">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
