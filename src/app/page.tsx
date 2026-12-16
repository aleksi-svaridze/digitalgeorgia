import Link from "next/link";
import { WEBSITE_CATEGORIES, WEBSITE_CATEGORY_LABELS } from "@/lib/constants";

export default function HomePage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">
        იყიდეთ და გაყიდეთ ქართული ვებსაიტები და აპლიკაციები
      </h1>
      <h2 className="mt-10 text-lg font-medium">საიტების კატეგორიები</h2>
      <ul className="mt-4 flex flex-wrap gap-3">
        {WEBSITE_CATEGORIES.map((category) => (
          <li key={category}>
            <Link
              href={`/listings?category=${category}`}
              className="block rounded border border-foreground/20 px-4 py-2 hover:border-foreground/60"
            >
              {WEBSITE_CATEGORY_LABELS[category]}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
