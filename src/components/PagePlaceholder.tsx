type Props = { title: string; description: string };

export function PagePlaceholder({ title, description }: Props) {
  return (
    <section>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 opacity-70">{description}</p>
    </section>
  );
}
