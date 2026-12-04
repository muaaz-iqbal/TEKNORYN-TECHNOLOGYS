"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Download,
  Sparkles,
  Copy,
  Check,
  Film,
  Subtitles,
  Image as ImageIcon,
  ArrowRight,
  Youtube,
} from "lucide-react";
import { Eyebrow } from "@/components/ui";
import { INTRO_VIDEO_CHAPTERS } from "@/lib/video-chapters";

const YOUTUBE_TITLE =
  "TEKNORYN TECHNOLOGIES — Official 3D Introduction | Websites from PKR 13,500 ($135), Android Apps & AURION 3.1 AI";

const YOUTUBE_DESCRIPTION = `Welcome to TEKNORYN TECHNOLOGIES (https://teknoryn.web.app/) — an official software, Android app, Next.js web platform, and AI engineering studio under the Mizanora ecosystem (https://mizanoraorg.web.app/), founded by Muaaz Iqbal in Kasur, Punjab, Pakistan.

Can you really get a custom, agency-grade website, e-commerce store, WhatsApp AI chatbot, or Android app at ultra-affordable, transparent prices? YES — because you work directly with the engineer building your product, with zero agency middlemen and an automatic 10% First-Project Welcome Discount!

🚀 LOWEST TRANSPARENT STARTING PRICES (10% First-Project Discount Included):
• Starter Website / Landing Page: PKR 13,500 ($135 USD)
• Business Website (5–12 Pages): PKR 31,500 ($315 USD)
• E-Commerce Online Storefront: PKR 49,500 ($495 USD)
• Website & WhatsApp AI Chatbot: PKR 36,000 ($360 USD)
• Android & Installable Mobile PWA App: PKR 72,000 ($720 USD)
• Full-Stack Web App / SaaS MVP: PKR 99,000 ($990 USD)
• Speed, SEO & Bug-Fix Sprint: PKR 5,500 ($55 USD)

⏱️ VIDEO CHAPTERS:
00:00 01 — Welcome to TEKNORYN TECHNOLOGIES (A Mizanora Venture)
00:17 02 — How Can Premium Software Be This Affordable?
00:32 03 — Complete Transparent Pricing (PKR, USD, AED & GBP)
00:58 04 — All 16 Software, App, Cloud & AI Services
01:17 05 — AURION 3.1 Multimodal AI (40 Models on Hugging Face)
01:33 06 — Meet Founder Muaaz Iqbal & Mizanora Ecosystem
01:53 07 — Simple 4-Step Delivery Process & 100% Code Ownership
02:08 08 — Start Your Project Today (10% Welcome Offer)

🌐 OFFICIAL LINKS:
• Website: https://teknoryn.web.app/
• Start a Project (10% Off): https://teknoryn.web.app/start-project/
• Transparent 35+ Country Pricing: https://teknoryn.web.app/pricing/
• All 16 Services: https://teknoryn.web.app/services/
• Founder Muaaz Iqbal: https://teknoryn.web.app/founder/
• AURION 3.1 on Hugging Face: https://huggingface.co/muaaziqbal/AURION
• Mizanora Parent Ecosystem: https://mizanoraorg.web.app/
• Direct WhatsApp: https://wa.me/923062015326 (+92 306 2015326)
• Email: mezanora.market@gmail.com

#TeknorynTechnologies #MuaazIqbal #Mizanora #WebsiteDevelopmentPakistan #AffordableWebDesign #AndroidAppDevelopment #NextJS #AURIONAI #AIChatbot #SoftwareHousePakistan`;

const YOUTUBE_TAGS =
  "TEKNORYN TECHNOLOGIES, Muaaz Iqbal, Mizanora, affordable website development Pakistan, website price in Pakistan, PKR 13500 website, custom website $135, Android app development Pakistan, Next.js software studio, AI WhatsApp chatbot, AURION 3.1 Hugging Face, e-commerce store development, Kasur software engineer, SaaS MVP development";

export function IntroVideoShowcase({
  mode = "compact",
}: {
  mode?: "compact" | "full";
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [started, setStarted] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  function playFromOverlay() {
    const el = videoRef.current;
    if (!el) return;
    setStarted(true);
    void el.play().catch(() => {});
  }

  function jumpToChapter(idx: number, seconds: number) {
    const el = videoRef.current;
    setActiveChapter(idx);
    if (!el) return;
    setStarted(true);
    el.currentTime = seconds;
    void el.play().catch(() => {});
  }

  function handleTimeUpdate() {
    const el = videoRef.current;
    if (!el) return;
    const t = el.currentTime;
    for (let i = INTRO_VIDEO_CHAPTERS.length - 1; i >= 0; i -= 1) {
      if (t >= INTRO_VIDEO_CHAPTERS[i].seconds) {
        if (activeChapter !== i) setActiveChapter(i);
        break;
      }
    }
  }

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2400);
    } catch {
      setCopiedKey(null);
    }
  }

  return (
    <section
      className="section container video-showcase-section"
      aria-label="Official 3D Studio Introduction Video"
    >
      {mode === "compact" && (
        <div className="section-top">
          <div>
            <Eyebrow>OFFICIAL 3D ANIMATED STUDIO FILM · 2:22 FULL HD</Eyebrow>
            <h2>
              Everything we build &amp; how much it costs.
              <br />
              <span>Explained simply in 2 minutes.</span>
            </h2>
            <p className="section-caption">
              Watch how TEKNORYN TECHNOLOGIES delivers custom websites from{" "}
              <strong>PKR 13,500 ($135)</strong>, online stores, Android apps,
              WhatsApp chatbots, and <strong>AURION 3.1 AI</strong> — with
              English &amp; easy Roman-Urdu subtitles.
            </p>
          </div>
          <Link className="button button-secondary" href="/video/">
            <Youtube size={16} />
            YouTube Kit &amp; Full Theatre
          </Link>
        </div>
      )}

      <div className="cinema-shell">
        <div className="cinema-stage">
          <video
            ref={videoRef}
            className="cinema-video"
            src="/media/teknoryn-intro-3d.mp4"
            poster="/media/teknoryn-intro-poster.jpg"
            controls
            playsInline
            preload="none"
            onPlay={() => setStarted(true)}
            onTimeUpdate={handleTimeUpdate}
          >
            <track
              kind="captions"
              src="/media/teknoryn-intro-en.vtt"
              srcLang="en"
              label="English"
              default
            />
            <track
              kind="captions"
              src="/media/teknoryn-intro-ur.vtt"
              srcLang="ur"
              label="Easy Roman Urdu"
            />
            Your browser does not support HTML5 video. You can download the full
            1080p introduction film directly below.
          </video>

          {!started && (
            <button
              type="button"
              className="cinema-play-overlay"
              onClick={playFromOverlay}
              aria-label="Play TEKNORYN TECHNOLOGIES 3D Introduction Video"
            >
              <span className="cinema-play-orb">
                <Play size={30} fill="currentColor" />
              </span>
              <span className="cinema-play-meta">
                <strong>Watch 3D Introduction Film</strong>
                <small>
                  Full HD 1080p · Voiceover + English &amp; Roman-Urdu Subtitles
                  · 2:22
                </small>
              </span>
            </button>
          )}
        </div>

        <div
          className="cinema-chapters"
          role="group"
          aria-label="Video chapters"
        >
          {INTRO_VIDEO_CHAPTERS.map((ch, idx) => (
            <button
              key={ch.num}
              type="button"
              className={`cinema-chapter-btn${activeChapter === idx ? " active" : ""}`}
              onClick={() => jumpToChapter(idx, ch.seconds)}
            >
              <span className="cinema-ch-top">
                <b>{ch.num}</b>
                <span>{ch.timeLabel}</span>
              </span>
              <span className="cinema-ch-title">{ch.title}</span>
            </button>
          ))}
        </div>

        <div className="cinema-actions">
          <div className="cinema-actions-left">
            <a
              href="/media/teknoryn-intro-3d.mp4"
              download="TEKNORYN-TECHNOLOGIES-3D-Intro-1080p.mp4"
              className="button button-secondary button-small"
            >
              <Download size={15} />
              Download 1080p MP4
            </a>
            <a
              href="/media/teknoryn-youtube-thumbnail.jpg"
              download="TEKNORYN-YouTube-Thumbnail-1280x720.jpg"
              className="button button-secondary button-small"
            >
              <ImageIcon size={15} />
              YouTube Thumbnail (HD)
            </a>
            {mode === "compact" && (
              <Link
                href="/video/"
                className="button button-secondary button-small"
              >
                <Film size={15} />
                Open YouTube Publish Kit
              </Link>
            )}
          </div>
          <Link href="/start-project/" className="button button-small">
            Start Project (10% Off)
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {mode === "full" && (
        <div className="youtube-kit-grid">
          <article className="card youtube-kit-card">
            <div className="youtube-kit-head">
              <div>
                <span className="deal-badge">
                  <Youtube size={13} /> Ready for YouTube Studio Upload
                </span>
                <h2 style={{ fontSize: 22, marginTop: 10 }}>
                  1-Click YouTube Publish Package
                </h2>
              </div>
            </div>
            <p style={{ marginBottom: 16 }}>
              Upload <code>TEKNORYN-TECHNOLOGIES-3D-Intro-1080p.mp4</code> and{" "}
              <code>TEKNORYN-YouTube-Thumbnail-1280x720.jpg</code> to YouTube
              Studio, then paste the optimized Title, Timestamped Description,
              Tags, and Subtitle <code>.srt</code> files below.
            </p>

            <div className="yt-field">
              <div className="yt-field-top">
                <strong>YouTube Title (High-CTR + Price Keywords)</strong>
                <button
                  type="button"
                  className="button button-secondary button-small"
                  onClick={() => void copyText("title", YOUTUBE_TITLE)}
                >
                  {copiedKey === "title" ? (
                    <Check size={14} />
                  ) : (
                    <Copy size={14} />
                  )}
                  {copiedKey === "title" ? "Copied!" : "Copy Title"}
                </button>
              </div>
              <pre className="yt-pre">{YOUTUBE_TITLE}</pre>
            </div>

            <div className="yt-field">
              <div className="yt-field-top">
                <strong>
                  YouTube Description (With Clickable Chapters &amp; Price List)
                </strong>
                <button
                  type="button"
                  className="button button-secondary button-small"
                  onClick={() => void copyText("desc", YOUTUBE_DESCRIPTION)}
                >
                  {copiedKey === "desc" ? (
                    <Check size={14} />
                  ) : (
                    <Copy size={14} />
                  )}
                  {copiedKey === "desc" ? "Copied!" : "Copy Description"}
                </button>
              </div>
              <pre
                className="yt-pre yt-pre-tall"
                tabIndex={0}
                role="region"
                aria-label="YouTube video description"
              >
                {YOUTUBE_DESCRIPTION}
              </pre>
            </div>

            <div className="yt-field">
              <div className="yt-field-top">
                <strong>YouTube SEO Tags</strong>
                <button
                  type="button"
                  className="button button-secondary button-small"
                  onClick={() => void copyText("tags", YOUTUBE_TAGS)}
                >
                  {copiedKey === "tags" ? (
                    <Check size={14} />
                  ) : (
                    <Copy size={14} />
                  )}
                  {copiedKey === "tags" ? "Copied!" : "Copy Tags"}
                </button>
              </div>
              <pre className="yt-pre">{YOUTUBE_TAGS}</pre>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                marginTop: 16,
              }}
            >
              <a
                href="/media/teknoryn-youtube-captions-en.srt"
                download="TEKNORYN-Intro-English.srt"
                className="button button-secondary button-small"
              >
                <Subtitles size={14} />
                Download English .SRT
              </a>
              <a
                href="/media/teknoryn-youtube-captions-ur.srt"
                download="TEKNORYN-Intro-Roman-Urdu.srt"
                className="button button-secondary button-small"
              >
                <Subtitles size={14} />
                Download Roman-Urdu .SRT
              </a>
              <a
                href="/media/teknoryn-intro-poster.jpg"
                download="TEKNORYN-Poster-1920x1080.jpg"
                className="button button-secondary button-small"
              >
                <Sparkles size={14} />
                Download 1080p Poster
              </a>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
