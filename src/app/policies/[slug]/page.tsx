import { notFound } from "next/navigation";
import Link from "next/link";
import { Info } from "lucide-react";
import { policies } from "@/lib/content";
import { pageMetadata } from "@/lib/site";
import { PageHeading } from "@/components/ui";
export function generateStaticParams() {
  return policies.map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = policies.find((p) => p.slug === slug);
  return p
    ? pageMetadata(
        `${p.title} — Draft`,
        `${p.title} template for TEKNORYN TECHNOLOGIES. Legal review is required before launch.`,
        `/policies/${slug}`,
      )
    : {};
}
export default async function Policy({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = policies.find((p) => p.slug === slug);
  if (!p) notFound();
  return (
    <>
      <PageHeading
        label="POLICY DRAFT · LEGAL REVIEW REQUIRED"
        title={p.title}
        description="A working template for professional review. Not legal advice, not a finalized agreement, and not ready to govern commercial activity."
      />
      <div className="container page-content">
        <div className="prose">
          <div className="notice notice-warning">
            <Info size={20} />
            <p>
              Before launch, finalize business contact details, applicable law,
              retention, commercial terms, and provider disclosures. This draft
              is not a substitute for an agreed, reviewed service contract.
            </p>
          </div>
          {p.sections.map(([h, p]) => (
            <section key={h}>
              <h2>{h}</h2>
              <p>{p}</p>
            </section>
          ))}
          <h2>Questions and related documents</h2>
          <p>
            The official contact channel is awaiting configuration. See{" "}
            <Link href="/contact">Contact</Link> for current availability and{" "}
            <Link href="/policies">all policy drafts</Link> for related
            documents.
          </p>
        </div>
      </div>
    </>
  );
}
