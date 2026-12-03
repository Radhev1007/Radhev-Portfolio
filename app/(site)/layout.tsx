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
import { getContent, getPosts } from "@/lib/cms";
import { site as builtInSite } from "@/lib/content";
import { fullNameOf } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme-config";
import "@/styles/globals.css";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-host-grotesk", display: "swap" });

/* One typeface, Host Grotesk, self-hosted through next/font. Hierarchy comes from size and colour. */

/** The site-wide title, description and share text, from the Studio (Website → Search & sharing, and Identity). */
export async function generateMetadata(): Promise<Metadata> {
  const { site, seo } = await getContent();
  const fullName = fullNameOf(site);
  return {
    metadataBase: new URL(builtInSite.url),
    title: { default: seo.title, template: `%s — ${fullName}` },
    description: seo.description,
    keywords: seo.keywords,
    authors: [{ name: fullName, url: builtInSite.url }],
    creator: fullName,
    applicationName: fullName,
    category: "design",
    alternates: { canonical: "/" },
    // the share image comes from app/(site)/opengraph-image.tsx
    openGraph: { type: "profile", url: "/", siteName: fullName, locale: "en_IN", title: seo.title, description: seo.description, firstName: site.name.first, lastName: site.name.last },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    formatDetection: { telephone: false, email: false, address: false },
    // Google Search Console ownership (URL-prefix property https://www.radhev.in/); keep it, or the property unverifies
    verification: { google: "YifXl9A4K9ljMZd9yQOb6AVcJcJu_xLoIV0ysDQIWpM" },
  };
}

export const viewport: Viewport = { themeColor: THEME_COLOR, colorScheme: "dark" };

/**
 * Entrance animations start hidden (opacity 0, or words pushed below their line) and are revealed by script. Without
 * script they would never appear, so for those visitors everything is shown as it is.
 */
const NO_SCRIPT_CSS = `[style*="opacity:0"]{opacity:1!important}[style*="translateY(105%)"],[style*="translateY(14px)"]{transform:none!important}`;

export default async function RootLayout({ children }: { children: ReactNode }) {
  // the same cached reads the pages make: the header and footer show the Studio's words and links, and the Writing
  // link appears once a post is published
  const [c, posts] = await Promise.all([getContent(), getPosts()]);
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <noscript>
          <style>{NO_SCRIPT_CSS}</style>
        </noscript>
        {/* Open every page on its hero so entrance choreography plays in full. */}
        <Script id="scroll-restoration" strategy="beforeInteractive">{`history.scrollRestoration='manual'`}</Script>
        <a
          href="#main"
          className="fixed left-4 top-4 z-[200] -translate-y-24 bg-bone px-4 py-2 text-ui text-ink focus:translate-y-0"
        >
          Skip to content
        </a>
        <SmoothScroll>
            <Navigation
              brand={c.site.brand}
              email={c.site.email}
              items={c.nav}
              labels={{ menu: c.labels.menu, writing: c.labels.navWriting }}
              hasPosts={posts.length > 0}
            />
            {children}
            <Footer
              brand={c.site.brand}
              role={c.site.role}
              tagline={c.site.tagline}
              nav={c.footerNav}
              links={c.footerLinks}
              labels={{ navTitle: c.labels.footerNavTitle, connectTitle: c.labels.footerConnectTitle, backToTop: c.labels.backToTop, rights: c.labels.rights }}
            />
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
