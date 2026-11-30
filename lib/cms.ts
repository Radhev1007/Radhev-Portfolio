import "server-only";
import { cache } from "react";
import { sanityFetch } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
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
  type VisualKind,
} from "@/lib/content";

/**
 * The site's content, from Sanity where it has been written there, from lib/content.ts everywhere else.
 *
 * Each field falls back on its own: leave a field empty in the Studio and the built-in text stays. Projects and
 * experience switch over as a list once at least one has been published in the Studio. Reads are cached and
 * refreshed by the publish webhook (app/api/revalidate), so the pages stay as fast as static ones.
 */

type Widen<T> = T extends string ? string : T extends readonly (infer U)[] ? Widen<U>[] : T extends object ? { -readonly [K in keyof T]: Widen<T[K]> } : T;
export type SiteContent = Widen<typeof builtInSite>;

type SanityImage = { asset?: { _ref?: string; _id?: string }; alt?: string } | null;

type SettingsDoc = Partial<{
  greeting: string;
  tagline: string;
  intro: string;
  highlights: { value: string; label: string }[];
  resume: string;
  aboutHeadline: string;
  about: string[];
  aboutClosing: string;
  contactHeadline: string;
  contactDescription: string[];
  email: string;
  phone: string;
  location: string;
}>;

type ProjectDoc = Partial<Omit<Project, "story" | "image" | "imageAlt" | "number" | "palette">> & {
  cover?: SanityImage;
  story?: Partial<Project["story"]>;
  palette?: Partial<Project["palette"]>;
};

type RoleDoc = Partial<Role>;

export type PostSummary = { title: string; slug: string; kind: string; publishedAt: string; excerpt?: string; cover?: SanityImage };
export type Post = PostSummary & { body?: unknown[] };

const has = <T,>(v: T[] | undefined | null): v is T[] => Array.isArray(v) && v.length > 0;
const text = (v: string | undefined | null, fallback: string) => (v && v.trim() ? v : fallback);
const imageUrl = (img: SanityImage, width: number) => (img?.asset ? urlFor(img).width(width).fit("max").url() : undefined);

const SETTINGS_Q = `*[_type == "siteSettings"][0]{greeting, tagline, intro, highlights[]{value, label}, resume, aboutHeadline, about, aboutClosing, contactHeadline, contactDescription, email, phone, location}`;
const PROJECTS_Q = `*[_type == "project" && defined(slug.current)] | order(coalesce(order, 999) asc, _createdAt asc){title, "slug": slug.current, client, status, categories, description, role, contribution, href, cover, story, visual, palette}`;
const ROLES_Q = `*[_type == "role"] | order(coalesce(order, 999) asc, _createdAt desc){company, title, location, from, to, summary, points}`;
const POSTS_Q = `*[_type == "post" && defined(slug.current) && publishedAt <= now()] | order(publishedAt desc){title, "slug": slug.current, "kind": coalesce(kind, "Article"), publishedAt, excerpt, cover}`;
const POST_Q = `*[_type == "post" && slug.current == $slug][0]{title, "slug": slug.current, "kind": coalesce(kind, "Article"), publishedAt, excerpt, cover, body}`;

const DEFAULT_PALETTE = { from: "#1a1a1a", to: "#0a0a0a", ink: "#ffffff" };

function toProject(d: ProjectDoc, i: number): Project {
  const s = d.story ?? {};
  const title = text(d.title, "Untitled project");
  return {
    slug: d.slug || `project-${i + 1}`,
    href: d.href || "",
    number: String(i + 1).padStart(2, "0"),
    title,
    status: d.status === "Concept" ? "Concept" : undefined,
    client: d.client || undefined,
    categories: d.categories ?? [],
    description: d.description ?? "",
    role: d.role ?? "",
    contribution: d.contribution ?? [],
    story: {
      seoTitle: text(s.seoTitle, title),
      seoDescription: text(s.seoDescription, d.description ?? ""),
      published: s.published ?? "",
      year: s.year ?? "",
      tools: s.tools ?? [],
      overview: s.overview ?? [],
      screens: (s.screens ?? []).filter((x) => x?.title || x?.body).map((x) => ({ title: x.title ?? "", body: x.body ?? "" })),
      decisions: s.decisions ?? [],
      scope: s.scope ?? "",
    },
    image: imageUrl(d.cover ?? null, 2000),
    imageAlt: d.cover?.alt || title,
    visual: (d.visual as VisualKind) || "dashboard",
    palette: { ...DEFAULT_PALETTE, ...(d.palette ?? {}) },
  };
}

function toRole(d: RoleDoc): Role {
  return {
    company: d.company ?? "",
    location: d.location ?? "",
    title: d.title ?? "",
    from: d.from ?? "",
    to: d.to ?? "",
    summary: d.summary ?? [],
    points: d.points ?? [],
  };
}

/** Everything the homepage and project pages show. One set of reads per request, shared by every section. */
export const getContent = cache(async () => {
  const [settings, projectDocs, roleDocs] = await Promise.all([
    sanityFetch<SettingsDoc>(SETTINGS_Q),
    sanityFetch<ProjectDoc[]>(PROJECTS_Q),
    sanityFetch<RoleDoc[]>(ROLES_Q),
  ]);
  const st = settings ?? {};
  const base = builtInSite as unknown as SiteContent;

  const site: SiteContent = {
    ...base,
    heroTitle: { greeting: text(st.greeting, base.heroTitle.greeting), tagline: text(st.tagline, base.heroTitle.tagline) },
    intro: st.intro?.trim() ? [st.intro] : base.intro,
    highlights: has(st.highlights) ? st.highlights : base.highlights,
    resume: text(st.resume, base.resume),
    email: text(st.email, base.email),
    phone: text(st.phone, base.phone),
    location: text(st.location, base.location),
  };

  return {
    site,
    aboutSection: { ...builtInAboutSection, headline: text(st.aboutHeadline, builtInAboutSection.headline) },
    about: has(st.about) ? st.about : [...builtInAbout],
    aboutClosing: text(st.aboutClosing, builtInAboutClosing),
    contactSection: {
      ...builtInContactSection,
      headline: text(st.contactHeadline, builtInContactSection.headline),
      description: has(st.contactDescription) ? st.contactDescription : [...builtInContactSection.description],
    },
    projects: has(projectDocs) ? projectDocs.map(toProject) : builtInProjects,
    experience: has(roleDocs) ? roleDocs.map(toRole) : builtInExperience,
  };
});

export type Content = Awaited<ReturnType<typeof getContent>>;

export async function getProjectBySlug(slug: string) {
  const { projects } = await getContent();
  return projects.find((p) => p.slug === slug);
}

/** Blog posts and case studies, newest first. Empty until posts are published in the Studio. */
export const getPosts = cache(async () => (await sanityFetch<PostSummary[]>(POSTS_Q)) ?? []);

export const getPost = cache(async (slug: string) => sanityFetch<Post>(POST_Q, { slug }));

export const postImage = (img: SanityImage | undefined, width: number) => imageUrl(img ?? null, width);
