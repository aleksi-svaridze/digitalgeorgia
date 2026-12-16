import Link from "next/link";
import { Container } from "@/components/Container";

const groups = [
  {
    title: "იყიდეთ",
    links: [
      { href: "/listings?type=website", label: "ვებსაიტები" },
      { href: "/listings?type=mobile_app", label: "მობილური აპლიკაციები" },
    ],
  },
  {
    title: "გაყიდეთ",
    links: [
      { href: "/dashboard/listings/new", label: "განცხადების დამატება" },
      { href: "/dashboard", label: "ჩემი განცხადებები" },
    ],
  },
  {
    title: "ანგარიში",
    links: [
      { href: "/login", label: "შესვლა" },
      { href: "/register", label: "რეგისტრაცია" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-[#2a0c17] text-white">
      <Container className="grid gap-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <p className="text-lg font-bold">Digital Georgia</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/75">
            საქართველოში შექმნილი ვებსაიტებისა და აპლიკაციების მარკეტპლეისი.
          </p>
        </div>
        {groups.map(({ title, links }) => (
          <div key={title}>
            <p className="font-semibold">{title}</p>
            <ul className="mt-2">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="inline-block py-1.5 text-sm text-white/75 hover:text-white hover:underline">
                    {label}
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
