import "server-only";
import { cache } from "react";
import { sanityFetch } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import * as builtIn from "@/lib/content";
import { mergeContent, type ProjectDoc, type RoleDoc, type SanityImage, type SettingsDoc } from "@/lib/content-merge";

export type { Content, SiteContent } from "@/lib/content-merge";

/**
 * The site's content, from the Studio (/studio) where it has been written there, from lib/content.ts everywhere else
 * (lib/content-merge.ts does the merging, field by field). Reads are cached and refreshed by the publish webhook
 * (app/api/revalidate), so the pages stay as fast as static ones.
 */

export type PostSummary = { title: string; slug: string; kind: string; publishedAt: string; excerpt?: string; cover?: SanityImage };
export type Post = PostSummary & { body?: unknown[] };

const imageUrl = (img: SanityImage, width: number) => (img?.asset ? urlFor(img).width(width).fit("max").url() : undefined);

/** The whole "Website" document: every field it has is used, so it is read as it is. */
const SETTINGS_Q = `*[_type == "siteSettings"][0]`;
const PROJECTS_Q = `*[_type == "project" && defined(slug.current)] | order(coalesce(order, 999) asc, _createdAt asc){title, "slug": slug.current, client, status, categories, description, role, contribution, href, cover, story}`;
const ROLES_Q = `*[_type == "role"] | order(coalesce(order, 999) asc, _createdAt desc){company, title, location, from, to, summary, points}`;
const POSTS_Q = `*[_type == "post" && defined(slug.current) && publishedAt <= now()] | order(publishedAt desc){title, "slug": slug.current, "kind": coalesce(kind, "Article"), publishedAt, excerpt, cover}`;
const POST_Q = `*[_type == "post" && slug.current == $slug][0]{title, "slug": slug.current, "kind": coalesce(kind, "Article"), publishedAt, excerpt, cover, body}`;

/** Everything the pages show. One set of reads per request, shared by the layout and every section. */
export const getContent = cache(async () => {
  const [settings, projectDocs, roleDocs] = await Promise.all([
    sanityFetch<SettingsDoc>(SETTINGS_Q),
    sanityFetch<ProjectDoc[]>(PROJECTS_Q),
    sanityFetch<RoleDoc[]>(ROLES_Q),
  ]);
  return mergeContent({ builtIn, settings, projectDocs, roleDocs, imageUrl });
});

export async function getProjectBySlug(slug: string) {
  const { projects } = await getContent();
  return projects.find((p) => p.slug === slug);
}

/** Blog posts and case studies, newest first. Empty until posts are published in the Studio. */
export const getPosts = cache(async () => (await sanityFetch<PostSummary[]>(POSTS_Q)) ?? []);

export const getPost = cache(async (slug: string) => sanityFetch<Post>(POST_Q, { slug }));

export const postImage = (img: SanityImage | undefined, width: number) => imageUrl(img ?? null, width);
