import type { Metadata, Viewport } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { origin } from "@/lib/site";
import { ErrorBoundary } from "@/components/error-boundary";
import { MotionExperience } from "@/features/experience/motion";
import { PageTracker } from "@/features/analytics/page-tracker";
import "./globals.css";

// Google Search Console site verification token. This is a public value meant
// to appear in the page HTML; it is not a secret. A build-time environment
// variable still overrides it for future changes.
const GOOGLE_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  "PiedLWGigl4PJjb1sUkoYc7PjDy9AjBX02JwfnO1gZg";

export const metadata: Metadata = {
  metadataBase: origin ? new URL(origin) : undefined,
  title: {
    default: "TEKNORYN TECHNOLOGIES — Build Intelligent. Solve Better.",
    template: "%s | TEKNORYN TECHNOLOGIES",
  },
  description:
    "Thoughtful websites, web applications, and AI-assisted solutions. Human-led technology services founded by Muaaz Iqbal.",
  robots: { index: !!origin, follow: !!origin },
  ...(GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  applicationName: "TEKNORYN TECHNOLOGIES",
  manifest: "/manifest.webmanifest",
  icons: { apple: "/brand/app-icon.png" },
};
export const viewport: Viewport = {
  themeColor: "#050d1c",
  width: "device-width",
  initialScale: 1,
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <PageTracker />
        <MotionExperience>
          <Header />
          <main id="main-content">
            <ErrorBoundary>{children}</ErrorBoundary>
          </main>
          <Footer />
        </MotionExperience>
      </body>
    </html>
  );
}
