import type { Metadata, Viewport } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AppDock } from "@/components/app-dock";
import { canonicalOrigin, defaultKeywords } from "@/lib/site";
import { ErrorBoundary } from "@/components/error-boundary";
import { MotionExperience } from "@/features/experience/motion";
import { ThemeProvider } from "@/features/experience/theme-provider";
import { PageTracker } from "@/features/analytics/page-tracker";
import "./globals.css";

const GOOGLE_SITE_VERIFICATIONS = Array.from(
  new Set(
    [
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
      "PiedLWGigl4PJjb1sUkoYc7PjDy9AjBX02JwfnO1gZg",
      "jSBcl9CFtpuhhe3M778hOM3bGz0DvpJ3K0DLpJNP2CM",
    ].filter((v): v is string => Boolean(v)),
  ),
);

export const metadata: Metadata = {
  metadataBase: new URL(canonicalOrigin),
  title: {
    default: "TEKNORYN TECHNOLOGIES — Build Intelligent. Solve Better.",
    template: "%s | TEKNORYN TECHNOLOGIES",
  },
  description:
    "Websites, Android apps, Next.js platforms, custom software, and AI-assisted solutions. Founder-led engineering studio by Muaaz Iqbal.",
  keywords: defaultKeywords,
  authors: [{ name: "Muaaz Iqbal", url: `${canonicalOrigin}/founder/` }],
  creator: "Muaaz Iqbal",
  publisher: "TEKNORYN TECHNOLOGIES",
  robots: { index: true, follow: true },
  alternates: {
    types: {
      "application/rss+xml": `${canonicalOrigin}/rss.xml`,
    },
  },
  ...(GOOGLE_SITE_VERIFICATIONS.length
    ? {
        verification: {
          google: GOOGLE_SITE_VERIFICATIONS,
        },
      }
    : {}),
  applicationName: "TEKNORYN TECHNOLOGIES",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/brand/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "TEKNORYN",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f8fd" },
    { media: "(prefers-color-scheme: dark)", color: "#060f21" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="navy" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <PageTracker />
        <ThemeProvider>
          <MotionExperience>
            <Header />
            <main id="main-content">
              <ErrorBoundary>{children}</ErrorBoundary>
            </main>
            <Footer />
            <AppDock />
          </MotionExperience>
        </ThemeProvider>
      </body>
    </html>
  );
}
