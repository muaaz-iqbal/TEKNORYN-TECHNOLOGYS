import { serviceBanner } from "@/lib/banners";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Info, ArrowUpRight } from "lucide-react";
import { services } from "@/lib/content";
import { pageMetadata, jsonLd, canonicalOrigin } from "@/lib/site";
import {
  PageHeading,
  ButtonLink,
  CheckItem,
  ServiceIcon,
  CTA,
} from "@/components/ui";

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((item) => item.slug === slug);
  if (!s) return {};
  return pageMetadata(s.title, s.description, `/services/${slug}`, false, {
    keywords: [
      s.title,
      `${s.title} Pakistan`,
      `${s.title} TEKNORYN`,
      "Muaaz Iqbal software studio",
    ],
  });
}

export default async function Service({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((item) => item.slug === slug);
  if (!s) notFound();

  const related = services.filter((item) => item.slug !== slug).slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd([
            {
              "@context": "https://schema.org",
              "@type": "Service",
              name: s.title,
              description: s.description,
              provider: {
                "@type": "Organization",
                "@id": `${canonicalOrigin}/#organization`,
                name: "TEKNORYN TECHNOLOGIES",
                url: `${canonicalOrigin}/`,
              },
              url: `${canonicalOrigin}/services/${slug}/`,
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
                  name: "Services",
                  item: `${canonicalOrigin}/services/`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: s.title,
                  item: `${canonicalOrigin}/services/${slug}/`,
                },
              ],
            },
          ]),
        }}
      />

      <PageHeading
        art={serviceBanner(s.slug)}
        label="OUR SERVICES"
        title={s.title}
        description={s.description}
      />

      <div className="container page-content">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <ChevronRight size={12} />
          <Link href="/services/">Services</Link>
          <ChevronRight size={12} />
          <span>{s.title}</span>
        </nav>

        <div className="detail-grid">
          <div className="prose">
            <span className="service-icon">
              <ServiceIcon name={s.icon} />
            </span>
            <h2>Start with the outcome.</h2>
            <p>{s.details}</p>
            <h2>A good fit for</h2>
            <p>{s.fit}</p>
            <h2>Scope before commitment.</h2>
            <p>
              We review your requirements, existing tools, budget, and timeline
              during discovery. The written proposal defines deliverables,
              exclusions, acceptance checks, and currency before any work is
              commissioned.
            </p>
            <div className="notice">
              <Info size={18} />
              <p>
                Third-party subscriptions, cloud hosting, Play Store / App Store
                fees, and external API usage charges remain separate unless
                explicitly listed in your proposal.
              </p>
            </div>
          </div>

          <aside className="panel" style={{ alignSelf: "start" }}>
            <h2>What we can scope together</h2>
            <ul className="check-list">
              {s.deliverables.map((d) => (
                <CheckItem key={d}>{d}</CheckItem>
              ))}
            </ul>
            <p>
              Your written proposal is the single source of truth for
              deliverables and schedule.
            </p>
            <ButtonLink href="/start-project/">Discuss your project</ButtonLink>
          </aside>
        </div>

        <section style={{ marginTop: 56 }} aria-labelledby="related-services">
          <h2 id="related-services" style={{ fontSize: 24, marginBottom: 20 }}>
            Related capabilities
          </h2>
          <div className="services-grid">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/services/${item.slug}/`}
                className="service-card"
              >
                <div className="service-top">
                  <span className="service-icon">
                    <ServiceIcon name={item.icon} />
                  </span>
                  <ArrowUpRight size={18} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <span className="service-learn">
                  Explore service <ArrowUpRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
      <CTA />
    </>
  );
}
