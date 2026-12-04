import { IntroVideoShowcase } from "@/components/intro-video-showcase";
import { INTRO_VIDEO_CHAPTERS } from "@/lib/video-chapters";
import { CTA } from "@/components/ui";
import { canonicalOrigin, jsonLd, pageMetadata } from "@/lib/site";
import { parentBrand } from "@/lib/content";

export const metadata = pageMetadata(
  "Official 3D Studio Introduction Film & YouTube Kit",
  "Watch the official Full HD 3D animated introduction video of TEKNORYN TECHNOLOGIES — explaining websites from PKR 13,500 ($135), Android apps, e-commerce stores, AURION 3.1 AI, and founder Muaaz Iqbal.",
  "/video/",
  false,
  {
    keywords: [
      "TEKNORYN TECHNOLOGIES video",
      "Muaaz Iqbal introduction",
      "affordable website PKR 13500",
      "3D studio showcase Pakistan",
      "AURION 3.1 AI demo",
    ],
  },
);

export default function StudioVideoPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: "TEKNORYN TECHNOLOGIES — Official 3D Studio Introduction (Websites from PKR 13,500 / $135, Android Apps & AURION 3.1 AI)",
            description:
              "Official Full HD 3D animated introduction film explaining everything TEKNORYN TECHNOLOGIES builds under Mizanora — starter websites from PKR 13,500 ($135), e-commerce stores from $495, AI & WhatsApp chatbots from $360, Android apps from $720, 16 engineering services, AURION 3.1 40-model AI on Hugging Face, and direct founder accountability by Muaaz Iqbal.",
            thumbnailUrl: [
              `${canonicalOrigin}/media/teknoryn-intro-poster.jpg`,
              `${canonicalOrigin}/media/teknoryn-youtube-thumbnail.jpg`,
            ],
            uploadDate: "2026-12-04T12:00:00Z",
            duration: "PT2M22S",
            contentUrl: `${canonicalOrigin}/media/teknoryn-intro-3d.mp4`,
            embedUrl: `${canonicalOrigin}/video/`,
            inLanguage: ["en", "ur"],
            publisher: {
              "@type": "Organization",
              name: "TEKNORYN TECHNOLOGIES",
              url: `${canonicalOrigin}/`,
              logo: {
                "@type": "ImageObject",
                url: `${canonicalOrigin}/brand/app-icon.png`,
              },
              parentOrganization: {
                "@type": "Organization",
                name: parentBrand.name,
                url: parentBrand.url,
              },
            },
            creator: {
              "@type": "Person",
              name: "Muaaz Iqbal",
              url: `${canonicalOrigin}/founder/`,
            },
            hasPart: INTRO_VIDEO_CHAPTERS.map((ch, idx) => ({
              "@type": "Clip",
              name: ch.title,
              startOffset: Math.round(ch.seconds),
              endOffset:
                idx < INTRO_VIDEO_CHAPTERS.length - 1
                  ? Math.round(INTRO_VIDEO_CHAPTERS[idx + 1].seconds)
                  : 142,
              url: `${canonicalOrigin}/video/#chapter-${ch.num}`,
            })),
          }),
        }}
      />

      <section className="page-heading">
        <div className="container">
          <p className="eyebrow">
            OFFICIAL 3D ANIMATED FILM · WEBSITE &amp; YOUTUBE MASTER (1080P)
          </p>
          <h1>
            See everything we build — and how affordable real engineering can
            be.
          </h1>
          <p className="lead">
            A complete 2-minute 22-second 3D animated walkthrough of TEKNORYN
            TECHNOLOGIES (a Mizanora venture founded by Muaaz Iqbal):
            transparent PKR &amp; USD pricing starting at PKR 13,500 ($135), all
            16 studio services, AURION 3.1 AI on Hugging Face, and ready-to-copy
            YouTube Studio metadata.
          </p>
        </div>
      </section>

      <IntroVideoShowcase mode="full" />

      <CTA />
    </>
  );
}
