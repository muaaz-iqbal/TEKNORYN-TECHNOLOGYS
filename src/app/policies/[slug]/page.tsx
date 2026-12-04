import { notFound } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Mail, MessageSquare, ArrowUpRight } from "lucide-react";
import { policies, parentBrand } from "@/lib/content";
import { businessEmail } from "@/lib/enquiries";
import { pageMetadata, jsonLd, canonicalOrigin } from "@/lib/site";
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
  const p = policies.find((item) => item.slug === slug);
  return p ? pageMetadata(p.title, p.summary, `/policies/${slug}`) : {};
}

export default async function Policy({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = policies.find((item) => item.slug === slug);
  if (!p) notFound();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `${p.title} | TEKNORYN TECHNOLOGIES`,
            description: p.summary,
            url: `${canonicalOrigin}/policies/${p.slug}/`,
            dateModified: "2026-12-04",
            publisher: {
              "@type": "Organization",
              "@id": `${canonicalOrigin}/#organization`,
              name: "TEKNORYN TECHNOLOGIES",
              parentOrganization: {
                "@type": "Organization",
                name: parentBrand.name,
                url: parentBrand.url,
              },
            },
          }),
        }}
      />
      <PageHeading
        label={`OFFICIAL GOVERNANCE POLICY · EFFECTIVE ${p.effectiveDate.toUpperCase()}`}
        title={p.title}
        description={p.summary}
      />
      <div className="container page-content">
        <div className="prose">
          <div className="notice">
            <ShieldCheck size={20} />
            <p>
              <strong>Active Studio Policy ({p.effectiveDate}).</strong> Applies
              to <strong>TEKNORYN TECHNOLOGIES</strong> (
              <code>https://teknoryn.web.app</code>), an official engineering
              venture under{" "}
              <a
                href={parentBrand.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {parentBrand.name}
              </a>{" "}
              founded by <strong>Muaaz Iqbal</strong> in Kasur, Punjab,
              Pakistan. Project-specific Statements of Work govern individual
              commissioned builds.
            </p>
          </div>
          {p.sections.map(([heading, body]) => (
            <section key={heading}>
              <h2>{heading}</h2>
              <p>{body}</p>
            </section>
          ))}
          <section>
            <h2>Direct Privacy, Security &amp; Legal Contact</h2>
            <p>
              For data access, export, deletion, NDA execution, security
              disclosures, or contract questions, contact{" "}
              <strong>TEKNORYN TECHNOLOGIES</strong> directly:
            </p>
            <div className="contact-options" style={{ marginTop: 14 }}>
              <a href={`mailto:${businessEmail}`}>
                <Mail size={16} /> {businessEmail}
              </a>
              <a href="https://wa.me/923062015326">
                <MessageSquare size={16} /> WhatsApp: +92 306 2015326
              </a>
              <Link href="/policies/">
                View all 10 governance policies <ArrowUpRight size={14} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
