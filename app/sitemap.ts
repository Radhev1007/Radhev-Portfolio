import type { MetadataRoute } from "next";
import { getContent, getPosts } from "@/lib/cms";
import { site, workPath } from "@/lib/content";

/**
 * The home page, each project's page, and the blog once something is published there. No `lastModified` on the
 * pages: the build time was stamped on every page at every deploy, which is not when any of them changed, and
 * search engines learn to ignore a date that is always new. Posts carry their publish date.
 */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ projects }, posts] = await Promise.all([getContent(), getPosts()]);
  return [
    { url: `${site.url}/`, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({ url: `${site.url}${workPath(p)}`, changeFrequency: "yearly" as const, priority: 0.8 })),
    ...(posts.length > 0 ? [{ url: `${site.url}/blog`, changeFrequency: "weekly" as const, priority: 0.6 }] : []),
    ...posts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: p.publishedAt,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
