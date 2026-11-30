import Image from "next/image";
import type { BannerId } from "@/lib/banners";
export function BannerArt({
  name,
  className = "",
  eager = false,
}: {
  name: BannerId;
  className?: string;
  eager?: boolean;
}) {
  return (
    <picture className={`banner-art ${className}`}>
      <source
        media="(max-width: 700px)"
        srcSet={`/art/banners/${name}-small.webp`}
      />
      <Image
        src={`/art/banners/${name}.webp`}
        alt=""
        width={1440}
        height={617}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        sizes="(max-width: 700px) 100vw, 1440px"
      />
    </picture>
  );
}
