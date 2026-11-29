import { notFound } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ChevronRight } from "lucide-react";
import { projects } from "@/lib/content";
import { pageMetadata } from "@/lib/site";
import { PageHeading, CTA, CheckItem, ButtonLink } from "@/components/ui";
import { ProjectPreview } from "@/components/project-preview";
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  return p
    ? pageMetadata(
        `${p.name} — Concept Project`,
        p.description,
        `/work/${slug}`,
      )
    : {};
}
export default async function Project({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  if (!p) notFound();
  return (
    <>
      <PageHeading
        label="CONCEPT PROJECT · NOT COMMISSIONED CLIENT WORK"
        title={p.name}
        description={p.description}
      />
      <div className="container page-content">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <ChevronRight size={12} />
          <Link href="/work">Our Work</Link>
          <ChevronRight size={12} />
          <span>{p.name}</span>
        </nav>
        <div className="project-detail-art">
          <ProjectPreview kind={p.color} />
        </div>
        <div className="detail-grid">
          <div className="prose">
            <div className="project-facts">
              <div>
                <small>Category</small>
                {p.category}
              </div>
              <div>
                <small>Status</small>Static interface study
              </div>
              <div>
                <small>Client</small>No client involved
              </div>
            </div>
            <h2>The exploration</h2>
            <p>{p.scope}</p>
            <h2>What this demonstrates</h2>
            <p>
              This concept communicates a possible visual and interaction
              direction. It is not a live service, a completed full-stack
              application, or evidence of performance, revenue, or customer
              adoption.
            </p>
            <div className="notice">
              <ShieldCheck size={20} />
              <p>
                No client identity, private information, or commissioned
                deliverable is used in this study. No client outcome or
                testimonial is claimed.
              </p>
            </div>
          </div>
          <aside className="panel" style={{ alignSelf: "start" }}>
            <h2>Interface ideas</h2>
            <ul className="check-list">
              {p.features.map((f) => (
                <CheckItem key={f}>{f}</CheckItem>
              ))}
            </ul>
            <ButtonLink href="/start-project">
              Discuss a similar idea
            </ButtonLink>
          </aside>
        </div>
      </div>
      <CTA />
    </>
  );
}
