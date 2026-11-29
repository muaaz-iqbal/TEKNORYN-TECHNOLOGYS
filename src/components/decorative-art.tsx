import Image from "next/image";
/** AI-generated abstract decoration only. Never evidence of a team, office or client delivery. */
export function DecorativeArt({
  name,
  className = "",
  eager = false,
}: {
  name: "vision-ribbon" | "precision-layers";
  className?: string;
  eager?: boolean;
}) {
  return (
    <picture className={`decorative-art ${className}`}>
      <source media="(max-width: 700px)" srcSet={`/art/${name}-small.webp`} />
      <Image
        src={`/art/${name}.webp`}
        alt=""
        width={1440}
        height={810}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "low" : undefined}
      />
    </picture>
  );
}
