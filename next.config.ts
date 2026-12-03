import type { NextConfig } from "next";
import { wgslTurbopackRule } from "@vgpu/wgsl/next";

/**
 * Two builds from one codebase.
 *
 * `npm run build` is the deployed one: Vercel serves it and Next optimises
 * images on request.
 *
 * `npm run build:static` writes a plain folder of HTML, CSS, JS and assets to
 * `out/`, which runs on anything that can serve files — GitHub Pages, S3,
 * Netlify, shared hosting over FTP. No Node, no Next.js runtime.
 *
 * The only thing static export gives up is on-request image optimisation. That
 * does cost something now: the project covers are the 1400-1841px originals as
 * JPEG, and the optimiser is what turns them into right-sized WebP/AVIF for each
 * screen, so the static build serves them as they are (larger, but unchanged).
 *
 * Next 16 only honours the image qualities listed in `images.qualities` (the
 * default is just 75) and rounds any other `quality` prop to the nearest one.
 * The covers ask for 90, so 90 is listed here.
 */
const STATIC = process.env.STATIC_EXPORT === "1";

/**
 * The image optimiser only fetches this project's own Sanity images. Allowing all of cdn.sanity.io would let anyone
 * run images from their own Sanity project through this site's optimiser.
 */
const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;

/**
 * Sent with every response. Kept to what cannot break the site: no full Content-Security-Policy yet (Vercel
 * Analytics, the Studio and the inline JSON-LD would each need allowing), only `frame-ancestors`, so no other site
 * can frame these pages. The game frame needs the microphone (voice chat), full screen and gamepads on this origin.
 */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=(), usb=(), microphone=(self), fullscreen=(self), gamepad=(self)" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // vgpu: .wgsl imports are prepared at build time into ShaderSource objects (typed in wgsl-env.d.ts)
  turbopack: {
    rules: {
      "*.wgsl": wgslTurbopackRule({ minify: true }),
    },
  },
  ...(STATIC
    ? { output: "export" as const, images: { unoptimized: true } }
    : {
        images: {
          formats: ["image/avif" as const, "image/webp" as const],
          qualities: [75, 90],
          // pictures uploaded in Sanity Studio (project covers, post images), from this project only
          remotePatterns: SANITY_PROJECT_ID
            ? [{ protocol: "https" as const, hostname: "cdn.sanity.io", pathname: `/images/${SANITY_PROJECT_ID}/**` }]
            : [],
        },
        // a static export has no server to send headers; the host's own settings apply there
        async headers() {
          return [{ source: "/:path*", headers: SECURITY_HEADERS }];
        },
      }),
};

export default nextConfig;
