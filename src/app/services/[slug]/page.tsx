import { serviceBanner } from "@/lib/banners";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Info } from "lucide-react";
import { services } from "@/lib/content";
import { pageMetadata, jsonLd, origin } from "@/lib/site";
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
  const s = services.find((s) => s.slug === slug);
  return s ? pageMetadata(s.title, s.description, `/services/${slug}`) : {};
}
export default async function Service({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((s) => s.slug === slug);
  if (!s) notFound();
  return (
    <>
      {origin && (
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
                  name: "TEKNORYN TECHNOLOGIES",
                  url: origin,
                },
                url: `${origin}/services/${slug}/`,
              },
              {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: origin,
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Services",
                    item: `${origin}/services/`,
                  },
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: s.title,
                    item: `${origin}/services/${slug}/`,
                  },
                ],
              },
            ]),
          }}
        />
      )}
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
          <Link href="/services">Services</Link>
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
              during discovery. The proposal defines what is included, what is
              not, and how we will test the agreed delivery. Availability is
              confirmed before any work is commissioned.
            </p>
            <div className="notice">
              <Info size={18} />
              <p>
                Third-party subscriptions, hosting, store fees, and provider
                charges are separate unless explicitly included. No paid
                resource is created without approval.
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
              These are possible scope items, not a universal fixed package.
              Your written proposal is the source of truth.
            </p>
            <ButtonLink href="/start-project">Discuss your project</ButtonLink>
          </aside>
        </div>
      </div>
      <CTA />
    </>
  );
}
