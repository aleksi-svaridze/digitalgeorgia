import Image from "next/image";
import { imageUrls } from "@/lib/images";
import type { Listing } from "@/lib/listings";
import { cn } from "@/lib/utils";

type Props = { listing: Pick<Listing, "title" | "image_paths">; label: string; skipFirst?: boolean; className?: string };

/** A listing's images as a grid; each opens in full size. */
export function ListingImages({ listing, label, skipFirst = false, className }: Props) {
  const images = imageUrls(listing.image_paths)
    .map((url, index) => ({ url, name: `${listing.title}, ${label} ${index + 1}` }))
    .slice(skipFirst ? 1 : 0);
  if (images.length === 0) return null;

  return (
    <ul className={cn("grid grid-cols-2 gap-3 sm:grid-cols-4", className)}>
      {images.map(({ url, name }) => (
        <li key={url}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="relative block aspect-8/5 overflow-hidden rounded-lg border bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <Image src={url} alt={name} fill sizes="(min-width: 640px) 200px, 50vw" className="object-cover object-left-top" />
          </a>
        </li>
      ))}
    </ul>
  );
}
