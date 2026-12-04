import Image from "next/image";

export function BrandLogo({
  showTagline = false,
  priority = false,
  compact = false,
}: {
  showTagline?: boolean;
  priority?: boolean;
  compact?: boolean;
}) {
  return (
    <span className={`brand-lockup ${compact ? "brand-lockup-compact" : ""}`}>
      <span className="brand-emblem-wrap" aria-hidden="true">
        <Image
          src="/brand/t-mark.webp"
          alt=""
          width={compact ? 36 : 42}
          height={compact ? 33 : 38}
          priority={priority}
        />
      </span>
      <span className="brand-word-group">
        <strong className="brand-word-primary">TEKNORYN</strong>
        <span className="brand-word-secondary">
          {showTagline ? "Build Intelligent. Solve Better." : "TECHNOLOGIES"}
        </span>
      </span>
    </span>
  );
}
