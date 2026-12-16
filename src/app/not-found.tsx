import Link from "next/link";
import { Container } from "@/components/Container";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <h1 className="text-3xl font-bold">გვერდი ვერ მოიძებნა</h1>
      <p className="mt-3 mb-8 text-muted-foreground">
        შეიძლება განცხადება წაიშალა ან ბმული არასწორია.
      </p>
      <Link href="/listings" className={buttonVariants({ size: "lg" })}>
        კატალოგის ნახვა
      </Link>
    </Container>
  );
}
