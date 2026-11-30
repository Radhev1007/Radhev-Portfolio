import type { Metadata, Viewport } from "next";
import { Host_Grotesk } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { ReactNode } from "react";
import { GlassCursor } from "@/components/Cursor/GlassCursor";
import { Footer } from "@/components/Footer/Footer";
import { Navigation } from "@/components/Navigation/Navigation";
import { SmoothScroll } from "@/components/Providers/SmoothScroll";
import { site } from "@/lib/content";
import { fullName, seoDescription, seoKeywords, seoTitle } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme-config";
import "@/styles/globals.css";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-host-grotesk", display: "swap" });

/* One typeface, Host Grotesk, self-hosted through next/font. Hierarchy comes from size and colour. */

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: seoTitle, template: `%s — ${fullName}` },
  description: seoDescription,
  keywords: seoKeywords,
  authors: [{ name: fullName, url: site.url }],
  creator: fullName,
  applicationName: fullName,
  category: "design",
  alternates: { canonical: "/" },
  // the share image comes from app/opengraph-image.tsx
  openGraph: { type: "profile", url: "/", siteName: fullName, locale: "en_IN", title: seoTitle, description: seoDescription, firstName: site.name.first, lastName: site.name.last },
  twitter: { card: "summary_large_image", title: seoTitle, description: seoDescription },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  formatDetection: { telephone: false, email: false, address: false },
  // Google Search Console ownership (URL-prefix property https://www.radhev.in/); keep it, or the property unverifies
  verification: { google: "YifXl9A4K9ljMZd9yQOb6AVcJcJu_xLoIV0ysDQIWpM" },
};

export const viewport: Viewport = { themeColor: THEME_COLOR, colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {/* Open every page on its hero so entrance choreography plays in full. */}
        <Script id="scroll-restoration" strategy="beforeInteractive">{`history.scrollRestoration='manual'`}</Script>
        <a
          href="#main"
          className="fixed left-4 top-4 z-[200] -translate-y-24 bg-bone px-4 py-2 text-[length:var(--text-ui)] text-ink focus:translate-y-0"
        >
          Skip to content
        </a>
        <SmoothScroll>
            <Navigation />
            {children}
            <Footer />
            <GlassCursor />
        </SmoothScroll>
        {/* Vercel Web Analytics: visits, pages, referrers, countries and devices, without cookies (vercel.com →
            project → Analytics). Sends nothing outside Vercel, e.g. on localhost or the static build. */}
        <Analytics />
        {/* Vercel Speed Insights: real visitors' loading and responsiveness scores (vercel.com → project → Speed Insights) */}
        <SpeedInsights />
      </body>
    </html>
  );
}
