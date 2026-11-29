import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { articles } from "@/lib/content";
import { pageMetadata, origin, jsonLd } from "@/lib/site";
import { PageHeading, CTA } from "@/components/ui";
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = articles.find((a) => a.slug === slug);
  return a ? pageMetadata(a.title, a.summary, `/insights/${slug}`) : {};
}
export default async function Article({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = articles.find((a) => a.slug === slug);
  if (!a) notFound();
  return (
    <>
      {origin && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: a.title,
              description: a.summary,
              url: `${origin}/insights/${slug}/`,
              author: {
                "@type": "Organization",
                name: "TEKNORYN TECHNOLOGIES",
                url: origin,
              },
            }),
          }}
        />
      )}
      <PageHeading
        label={`${a.category.toUpperCase()} · ${a.read.toUpperCase()}`}
        title={a.title}
        description={a.summary}
      />
      <article className="container page-content">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/insights">Insights</Link>
          <ChevronRight size={12} />
          <span>Article</span>
        </nav>
        <div className="prose">
          <p style={{ fontSize: 11 }}>
            By TEKNORYN TECHNOLOGIES · General planning guidance
          </p>
          {a.sections.map(([h, p]) => (
            <section key={h}>
              <h2>{h}</h2>
              <p>{p}</p>
            </section>
          ))}
          <h2>Turn the next question into a useful brief.</h2>
          <p>
            Write down your users, the problem, constraints, and a realistic
            first outcome. You can organize those details in our{" "}
            <Link href="/start-project">project brief builder</Link>.
          </p>
        </div>
      </article>
      <CTA />
    </>
  );
}
