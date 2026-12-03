/**
 * Turns what the Studio holds into the content the pages show.
 *
 * Every field falls back on its own: leave it empty in the Studio and the built-in value from lib/content.ts stays.
 * Lists (projects, experience, approach steps, tools, link lists, socials) switch over as a whole once the Studio has
 * at least one usable entry. The module is pure (no network, no Next.js) and is handed the built-in content and the
 * image-URL builder, so tools/content-tests can check every fallback without Sanity.
 */
import type { LinkItem, Labels, Project, Role, SectionCopy, SectionId, Tool } from "./content";

type BuiltIn = typeof import("./content");

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : T extends object
      ? { -readonly [K in keyof T]: Widen<T[K]> }
      : T;
export type SiteContent = Widen<BuiltIn["site"]>;

export type SanityImage = { asset?: { _ref?: string; _id?: string }; alt?: string } | null | undefined;
export type ImageUrl = (img: SanityImage, width: number) => string | undefined;

type LinkDoc = { label?: string; url?: string };

/** The Studio's "Website" document (sanity/schemaTypes/siteSettings.ts). Every field is optional. */
export type SettingsDoc = Partial<{
  firstName: string;
  lastName: string;
  brand: string;
  role: string;
  statement: string;
  footerTagline: string;
  email: string;
  phone: string;
  location: string;
  resume: string;
  socials: { label?: string; url?: string; icon?: string }[];
  greeting: string;
  tagline: string;
  intro: string;
  highlights: { value?: string; label?: string }[];
  heroCta: string;
  portrait: SanityImage;
  aboutLabel: string;
  aboutHeadline: string;
  about: string[];
  aboutClosing: string;
  workLabel: string;
  workHeadline: string;
  workDescription: string;
  workLinks: LinkDoc[];
  approachLabel: string;
  approachHeadline: string;
  approachDescription: string;
  approachSteps: { title?: string; body?: string; image?: SanityImage }[];
  tools: { name?: string; mark?: string; logo?: SanityImage }[];
  experienceLabel: string;
  experienceHeadline: string;
  experienceDescription: string;
  bandLine: string;
  bandLineNarrow: string;
  bandCta: string;
  contactLabel: string;
  contactHeadline: string;
  contactDescription: string[];
  contactLinks: LinkDoc[];
  footerLinks: LinkDoc[];
  labels: Partial<Record<keyof Labels, string>>;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  shareTags: string;
}>;

export type ProjectDoc = Partial<Omit<Project, "story" | "image" | "imageAlt" | "number">> & {
  cover?: SanityImage;
  story?: Partial<Project["story"]>;
};

export type RoleDoc = Partial<Role>;

const present = (v: string | undefined | null): v is string => !!v && !!v.trim();
const text = (v: string | undefined | null, fallback: string) => (present(v) ? v : fallback);
const has = <T,>(v: T[] | undefined | null): v is T[] => Array.isArray(v) && v.length > 0;
/** A list from the Studio when it has at least one usable entry, otherwise the built-in one. */
const listOr = <T,>(items: T[], fallback: T[]) => (items.length > 0 ? items : fallback);

const section = (label?: string, headline?: string, description?: string, base?: SectionCopy): SectionCopy => {
  const b = base ?? { label: "", headline: "" };
  const desc = present(description) ? description : b.description;
  return { label: text(label, b.label), headline: text(headline, b.headline), ...(desc ? { description: desc } : {}) };
};

const links = (docs: LinkDoc[] | undefined, fallback: LinkItem[]): LinkItem[] =>
  listOr(
    (docs ?? []).filter((l) => present(l.label) && present(l.url)).map((l) => ({ label: l.label!.trim(), href: l.url!.trim() })),
    fallback,
  );

export function toProject(d: ProjectDoc, i: number, imageUrl: ImageUrl): Project {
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
  };
}

export function toRole(d: RoleDoc): Role {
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

export function mergeContent({
  builtIn: B,
  settings,
  projectDocs,
  roleDocs,
  imageUrl,
}: {
  builtIn: BuiltIn;
  settings: SettingsDoc | null;
  projectDocs: ProjectDoc[] | null;
  roleDocs: RoleDoc[] | null;
  imageUrl: ImageUrl;
}) {
  const st = settings ?? {};
  const base = B.site as unknown as SiteContent;

  const socials = listOr(
    (st.socials ?? [])
      .filter((s) => present(s.label) && present(s.url))
      .map((s) => ({ label: s.label!.trim(), href: s.url!.trim(), icon: s.icon ?? "" })),
    base.socials,
  );

  const site: SiteContent = {
    ...base,
    name: { first: text(st.firstName, base.name.first), last: text(st.lastName, base.name.last) },
    brand: text(st.brand, base.brand),
    role: text(st.role, base.role),
    statement: text(st.statement, base.statement),
    tagline: text(st.footerTagline, base.tagline),
    email: text(st.email, base.email),
    phone: text(st.phone, base.phone),
    location: text(st.location, base.location),
    resume: text(st.resume, base.resume),
    socials,
    heroTitle: { greeting: text(st.greeting, base.heroTitle.greeting), tagline: text(st.tagline, base.heroTitle.tagline) },
    intro: present(st.intro) ? [st.intro] : base.intro,
    highlights: listOr(
      (st.highlights ?? []).filter((h) => present(h.value) && present(h.label)) as { value: string; label: string }[],
      base.highlights,
    ),
    heroCtas: { primary: { ...base.heroCtas.primary, label: text(st.heroCta, base.heroCtas.primary.label) } },
  };

  const labels = Object.fromEntries(
    (Object.keys(B.labels) as (keyof Labels)[]).map((k) => [k, text(st.labels?.[k], B.labels[k])]),
  ) as Labels;

  const builtInLinks = B.defaultLinks(site);
  const bandLine = text(st.bandLine, B.band.line);
  const narrow = (st.bandLineNarrow ?? "").split("\n").map((l) => l.trim()).filter(Boolean);

  return {
    site,
    portrait: { src: imageUrl(st.portrait, 1200) ?? B.portrait.src, alt: text(st.portrait?.alt, B.portrait.alt) },
    aboutSection: section(st.aboutLabel, st.aboutHeadline, undefined, B.aboutSection),
    about: has(st.about) ? st.about.filter(present) : [...B.about],
    aboutClosing: text(st.aboutClosing, B.aboutClosing),
    workSection: section(st.workLabel, st.workHeadline, st.workDescription, B.workSection),
    workLinks: links(st.workLinks, builtInLinks.work),
    approachSection: section(st.approachLabel, st.approachHeadline, st.approachDescription, B.approachSection),
    approach: listOr(
      (st.approachSteps ?? [])
        .filter((s) => present(s.title))
        .map((s) => ({ title: s.title!.trim(), body: s.body?.trim() ?? "", image: imageUrl(s.image, 800) ?? "" })),
      B.approach,
    ),
    tools: listOr(
      (st.tools ?? [])
        .map((t): Tool => ({ name: t.name?.trim() ?? "", mark: t.mark || undefined, logo: imageUrl(t.logo, 128) }))
        .filter((t) => t.name && (t.mark || t.logo)),
      B.tools,
    ),
    experienceSection: section(st.experienceLabel, st.experienceHeadline, st.experienceDescription, B.experienceSection),
    experience: has(roleDocs) ? roleDocs.map(toRole) : B.experience,
    band: {
      line: bandLine,
      // a new line without its own phone break shows as one line there too
      narrowLines: narrow.length > 0 ? narrow : present(st.bandLine) ? [bandLine] : B.band.narrowLines,
      cta: text(st.bandCta, B.band.cta),
    },
    contactSection: {
      label: text(st.contactLabel, B.contactSection.label),
      headline: text(st.contactHeadline, B.contactSection.headline),
      description: has(st.contactDescription) ? st.contactDescription.filter(present) : [...B.contactSection.description],
    },
    contactLinks: links(st.contactLinks, builtInLinks.contact),
    footerLinks: links(st.footerLinks, builtInLinks.footer),
    projects: has(projectDocs) ? projectDocs.map((d, i) => toProject(d, i, imageUrl)) : B.projects,
    labels,
    nav: B.navItems.map((n) => ({ id: n.id as SectionId, label: labels[n.labelKey] })),
    footerNav: B.footerNav.map((n) => ({ target: n.target as SectionId, label: labels[n.labelKey] })),
    seo: {
      title: text(st.seoTitle, B.seoCopy.title),
      description: text(st.seoDescription, B.seoCopy.description),
      keywords: has(st.seoKeywords) ? st.seoKeywords.filter(present) : B.seoCopy.keywords,
      shareTags: text(st.shareTags, B.seoCopy.shareTags),
    },
  };
}

export type Content = ReturnType<typeof mergeContent>;
