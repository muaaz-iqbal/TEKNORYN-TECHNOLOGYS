import { FaceSearch } from "@/features/face/face-search";
import { Reveal, ProAmbient } from "@/components/pro-motion";
import { PageHeading, CTA, ButtonLink, Eyebrow } from "@/components/ui";
import { pageMetadata } from "@/lib/site";
import { faceSearchFeature } from "@/lib/content";
import { Camera, ShieldCheck, Zap, Lock } from "lucide-react";

export const metadata = pageMetadata(
  "Face Search — local, privacy-first experience",
  "A local, privacy-first face matching experience from TEKNORYN TECHNOLOGIES. Capture from your camera and match on-device — no faces ever leave your browser.",
  "/face-search",
);

export default function FaceSearchPage() {
  return (
    <>
      <ProAmbient />
      <PageHeading
        label="FACE SEARCH EXPERIENCE"
        title="Search a face. On your device."
        description="A local, privacy-first face matching experience. Capture from your camera and compare against a local gallery entirely in your browser — no frames, faces, or signatures are uploaded anywhere."
        art="intelligence"
      />
      <div className="container page-content">
        <Reveal>
          <div className="notice">
            <Camera size={19} />
            <p>
              <strong>Honest demo.</strong> This is a local browser demo of
              camera capture and on-device image matching using a lightweight
              perceptual signature. It is not a production face-recognition or
              identity-verification system.
            </p>
          </div>
        </Reveal>

        <Reveal style={{ marginTop: 22 }}>
          <FaceSearch />
        </Reveal>

        <div
          className="detail-grid"
          style={{ marginTop: 34, gridTemplateColumns: "1fr 1fr" }}
        >
          <Reveal className="panel">
            <Eyebrow>WHAT IT DOES</Eyebrow>
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>
              Live capture, local matching
            </h2>
            <ul
              className="check-list"
              style={{ margin: 0, padding: 0, listStyle: "none" }}
            >
              {faceSearchFeature.features.map((f) => (
                <li
                  key={f}
                  style={{ display: "flex", gap: 8, marginBottom: 10 }}
                >
                  <Zap size={16} color="#00d4ff" />
                  <span style={{ fontSize: 14 }}>{f}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="panel" delay={2}>
            <Eyebrow>PRIVACY BY DESIGN</Eyebrow>
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>
              Nothing leaves your device
            </h2>
            <p style={{ fontSize: 14, marginTop: 0 }}>
              The camera stream is processed only inside this page. The
              perceptual signature is computed in your browser and compared
              against synthetic local references — no network request carries
              any image or face data.
            </p>
            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                marginTop: 14,
              }}
            >
              <ButtonLink href="/start-project/">
                Build something like this
              </ButtonLink>
              <ButtonLink href="/ai/" secondary>
                <ShieldCheck size={15} /> AI models
              </ButtonLink>
            </div>
          </Reveal>
        </div>

        <Reveal
          className="panel"
          style={{
            marginTop: 26,
            display: "flex",
            gap: 10,
            alignItems: "flex-start",
          }}
        >
          <Lock size={18} color="#37e08a" />
          <p style={{ margin: 0, fontSize: 13.5, color: "var(--muted)" }}>
            Camera access requires your explicit permission and works only in a
            secure (HTTPS) context. If you deny access or the camera is
            unavailable, the demo stays inert and stores nothing.
          </p>
        </Reveal>
      </div>
      <CTA />
    </>
  );
}
