import Image from "next/image";
export default function Loading() {
  return (
    <section
      className="container section"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="page-loader" role="status">
        <Image src="/brand/t-icon.webp" width={56} height={52} alt="" />
        <span>Getting things ready…</span>
      </div>
      <div className="skeleton skeleton-heading" />
      <div className="skeleton skeleton-copy" />
      <div className="skeleton skeleton-panel" />
    </section>
  );
}
