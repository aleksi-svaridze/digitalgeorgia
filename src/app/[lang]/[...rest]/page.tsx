import { notFound } from "next/navigation";

/** Shows the translated not-found page for unknown addresses. */
export default function UnknownPage() {
  notFound();
}
