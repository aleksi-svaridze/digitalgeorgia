import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/PagePlaceholder";

export const metadata: Metadata = { title: "კატალოგი" };

export default function ListingsPage() {
  return (
    <PagePlaceholder
      title="კატალოგი"
      description="აქ იქნება დამტკიცებული განცხადებები, ძებნა და ფილტრები."
    />
  );
}
