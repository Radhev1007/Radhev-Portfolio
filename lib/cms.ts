import "server-only";
import { cache } from "react";
import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "@/keystatic.config";
import {
  about as builtInAbout,
  aboutClosing as builtInAboutClosing,
  aboutSection as builtInAboutSection,
  contactSection as builtInContactSection,
  experience as builtInExperience,
  projects as builtInProjects,
  site as builtInSite,
  type Project,
  type Role,
} from "@/lib/content";

/**
 * The site's content, from the admin's files (/content, edited at /keystatic) where they have been written, from
 * lib/content.ts everywhere else.
 *
 * Each field falls back on its own: leave a field empty in the admin and the built-in text stays. Projects and
 * experience switch over as a list once at least one has been saved in the admin. The pages are built ahead of time,
 * so they stay fast; saving in the admin rebuilds the site.
 */

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : T extends object
      ? { -readonly [K in keyof T]: Widen<T[K]> }
      : T;
export type SiteContent = Widen<typeof builtInSite>;

type Cover = { src: string; alt?: string } | null;

export type PostSummary = { title: string; slug: string; kind: string; publishedAt: string; excerpt?: string; cover?: Cover };
export type Post = PostSummary & { body?: unknown[] };

const reader = createReader(process.cwd(), keystaticConfig);

const has = <T>(v: readonly T[] | undefined | null): v is T[] => Array.isArray(v) && v.length > 0;
const text = (v: string | undefined | null, fallback: string) => (v && v.trim() ? v : fallback);
const lines = (v: readonly string[] | undefined | null) => (v ?? []).filter((s) => s.trim());
const byOrder = <T extends { order: number | null }>(a: { entry: T }, b: { entry: T }) => (a.entry.order ?? 999) - (b.entry.order ?? 999);
const cover = (src: string | null | undefined, alt: string | null | undefined): Cover => (src ? { src, alt: alt || undefined } : null);

/** Everything the homepage and project pages show. One set of reads per request, shared by every section. */
export const getContent = cache(async () => {
  const [st, projectFiles, roleFiles] = await Promise.all([
    reader.singletons.settings.read(),
    reader.collections.projects.all(),
    reader.collections.experience.all(),
  ]);
  const base = builtInSite as unknown as SiteContent;

  const site: SiteContent = {
    ...base,
    heroTitle: { greeting: text(st?.greeting, base.heroTitle.greeting), tagline: text(st?.tagline, base.heroTitle.tagline) },
    intro: st?.intro?.trim() ? [st.intro] : base.intro,
    highlights: has(st?.highlights) ? st.highlights.map((h) => ({ value: h.value, label: h.label })) : base.highlights,
    resume: st?.resumeFile || text(st?.resume, base.resume),
    email: text(st?.email, base.email),
    phone: text(st?.phone, base.phone),
    location: text(st?.location, base.location),
    tagline: text(st?.footerTagline, base.tagline),
  };

  const projects: Project[] = projectFiles.sort(byOrder).map(({ slug, entry: d }, i) => {
    const s = d.story;
    const title = text(d.title, "Untitled project");
    return {
      slug,
      href: d.href ?? "",
      number: String(i + 1).padStart(2, "0"),
      title,
      status: d.status === "Concept" ? "Concept" : undefined,
      client: d.client || undefined,
      categories: lines(d.categories),
      description: d.description,
      role: d.role,
      contribution: lines(d.contribution),
      story: {
        seoTitle: text(s.seoTitle, title),
        seoDescription: text(s.seoDescription, d.description),
        published: s.published,
        year: s.year,
        tools: lines(s.tools),
        overview: lines(s.overview),
        screens: s.screens.filter((x) => x.title || x.body),
        decisions: lines(s.decisions),
        scope: s.scope,
      },
      image: d.cover ?? undefined,
      imageAlt: d.coverAlt || title,
    };
  });

  const experience: Role[] = roleFiles.sort(byOrder).map(({ entry: d }) => ({
    company: d.company,
    location: d.location,
    title: d.title,
    from: d.from,
    to: d.to,
    summary: lines(d.summary),
    points: lines(d.points),
  }));

  return {
    site,
    aboutSection: { ...builtInAboutSection, headline: text(st?.aboutHeadline, builtInAboutSection.headline) },
    about: has(st?.about) ? lines(st.about) : [...builtInAbout],
    aboutClosing: text(st?.aboutClosing, builtInAboutClosing),
    contactSection: {
      ...builtInContactSection,
      headline: text(st?.contactHeadline, builtInContactSection.headline),
      description: has(st?.contactDescription) ? lines(st.contactDescription) : [...builtInContactSection.description],
    },
    projects: projects.length ? projects : builtInProjects,
    experience: experience.length ? experience : builtInExperience,
  };
});

export type Content = Awaited<ReturnType<typeof getContent>>;

/** The picture uploaded for the social share card ("Social share image" in Site settings), or null. */
export const getShareImage = cache(async () => (await reader.singletons.settings.read())?.shareImage ?? null);

export async function getProjectBySlug(slug: string) {
  const { projects } = await getContent();
  return projects.find((p) => p.slug === slug);
}

const summary = (slug: string, d: Awaited<ReturnType<typeof reader.collections.posts.all>>[number]["entry"]): PostSummary => ({
  title: d.title,
  slug,
  kind: d.kind || "Article",
  publishedAt: d.publishedAt ?? "",
  excerpt: d.excerpt || undefined,
  cover: cover(d.cover, d.coverAlt),
});

/** Blog posts and case studies, newest first. Empty until posts are written in the admin. */
export const getPosts = cache(async (): Promise<PostSummary[]> => {
  const now = new Date().toISOString().slice(0, 10);
  const files = await reader.collections.posts.all();
  return files
    .map(({ slug, entry }) => summary(slug, entry))
    .filter((p) => p.publishedAt && p.publishedAt <= now)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
});

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const d = await reader.collections.posts.read(slug);
  if (!d) return null;
  return { ...summary(slug, d), body: await d.body() };
});

/** A post's cover address. The admin saves pictures at their final size, so no width is needed. */
export const postImage = (img: Cover | undefined) => img?.src;
