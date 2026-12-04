import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import { articles } from "@/lib/content";
import { pageMetadata, canonicalOrigin, jsonLd } from "@/lib/site";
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
  const a = articles.find((item) => item.slug === slug);
  if (!a) return {};
  return pageMetadata(a.title, a.summary, `/insights/${slug}`, false, {
    ogType: "article",
    keywords: [a.category, a.title, "Muaaz Iqbal", "TEKNORYN TECHNOLOGIES"],
  });
}

export default async function Article({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = articles.find((item) => item.slug === slug);
  if (!a) notFound();

  const moreArticles = articles
    .filter((item) => item.slug !== slug)
    .slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd([
            {
              "@context": "https://schema.org",
              "@type": "Article",
              headline: a.title,
              description: a.summary,
              url: `${canonicalOrigin}/insights/${slug}/`,
              datePublished: "2026-12-04",
              dateModified: "2026-12-04",
              author: {
                "@type": "Person",
                "@id": `${canonicalOrigin}/founder/#person`,
                name: "Muaaz Iqbal",
                url: `${canonicalOrigin}/founder/`,
              },
              publisher: {
                "@type": "Organization",
                "@id": `${canonicalOrigin}/#organization`,
                name: "TEKNORYN TECHNOLOGIES",
                url: `${canonicalOrigin}/`,
                logo: {
                  "@type": "ImageObject",
                  url: `${canonicalOrigin}/brand/app-icon.png`,
                },
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: `${canonicalOrigin}/`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Insights",
                  item: `${canonicalOrigin}/insights/`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: a.title,
                  item: `${canonicalOrigin}/insights/${slug}/`,
                },
              ],
            },
          ]),
        }}
      />

      <PageHeading
        label={`${a.category.toUpperCase()} · ${a.read.toUpperCase()}`}
        title={a.title}
        description={a.summary}
      />

      <article className="container page-content">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <ChevronRight size={12} />
          <Link href="/insights/">Insights</Link>
          <ChevronRight size={12} />
          <span>{a.category}</span>
        </nav>

        <div className="prose">
          <p style={{ fontSize: 12.5 }}>
            By <Link href="/founder/">Muaaz Iqbal</Link> · TEKNORYN TECHNOLOGIES
            Engineering Notes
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
            <Link href="/start-project/">project brief builder</Link> or compare
            regional launch bands on our{" "}
            <Link href="/pricing/">pricing page</Link>.
          </p>
        </div>

        <section style={{ marginTop: 56 }} aria-labelledby="more-insights">
          <h2 id="more-insights" style={{ fontSize: 24, marginBottom: 20 }}>
            More engineering notes
          </h2>
          <div className="content-grid">
            {moreArticles.map((item) => (
              <Link
                className="article-card"
                href={`/insights/${item.slug}/`}
                key={item.slug}
              >
                <span className="article-category">{item.category}</span>
                <h3 style={{ fontSize: 19, margin: "12px 0 10px" }}>
                  {item.title}
                </h3>
                <p>{item.summary}</p>
                <span>
                  {item.read}
                  <ArrowUpRight size={17} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </article>
      <CTA />
    </>
  );
}
