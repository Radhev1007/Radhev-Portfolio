/**
 * Writes the site's current content (lib/content.ts) as a Sanity import file, so the Studio starts with exactly
 * what the site shows today instead of empty forms: every field of the "Website" document, the projects and the
 * experience. The portrait, the approach pictures and the project covers are uploaded from public/.
 *
 *   npm run sanity:seed                       → writes sanity/seed.ndjson
 *   npx sanity dataset import sanity/seed.ndjson production --replace
 *
 * Re-running the import with --replace puts these documents back as they are in lib/content.ts.
 */
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  about,
  aboutClosing,
  aboutSection,
  approach,
  approachSection,
  band,
  contactSection,
  defaultLinks,
  experience,
  experienceSection,
  labels,
  portrait,
  projects,
  seoCopy,
  site,
  tools,
  workSection,
} from "../lib/content.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let k = 0;
const key = () => `k${(k++).toString(36)}`;
const keyed = <T extends object>(items: T[]) => items.map((it) => ({ _key: key(), ...it }));
const texts = (items: readonly string[]) => [...items];
/** An image field whose file the import uploads from public/. */
const upload = (publicPath: string, alt?: string) => ({
  _type: "image",
  ...(alt ? { alt } : {}),
  _sanityAsset: `image@${pathToFileURL(resolve(root, "public", publicPath.replace(/^\//, ""))).href}`,
});
const linkDocs = (items: { label: string; href: string }[]) => keyed(items.map((l) => ({ _type: "link", label: l.label, url: l.href })));
const links = defaultLinks(site);

const docs: object[] = [];

docs.push({
  _id: "siteSettings",
  _type: "siteSettings",
  // Identity
  firstName: site.name.first,
  lastName: site.name.last,
  brand: site.brand,
  role: site.role,
  statement: site.statement,
  footerTagline: site.tagline,
  email: site.email,
  phone: site.phone,
  location: site.location,
  resume: site.resume,
  socials: keyed(site.socials.map((p) => ({ _type: "social", label: p.label, url: p.href, icon: p.icon }))),
  // Hero
  greeting: site.heroTitle.greeting,
  tagline: site.heroTitle.tagline,
  intro: site.intro.join(" "),
  highlights: keyed(site.highlights.map((h) => ({ _type: "highlight", value: h.value, label: h.label }))),
  heroCta: site.heroCtas.primary.label,
  portrait: upload(portrait.src, portrait.alt),
  // About
  aboutLabel: aboutSection.label,
  aboutHeadline: aboutSection.headline,
  about: texts(about),
  aboutClosing,
  // Selected work
  workLabel: workSection.label,
  workHeadline: workSection.headline,
  workDescription: workSection.description,
  workLinks: linkDocs(links.work),
  // Approach
  approachLabel: approachSection.label,
  approachHeadline: approachSection.headline,
  approachDescription: approachSection.description,
  approachSteps: keyed(approach.map((a) => ({ _type: "step", title: a.title, body: a.body, image: upload(a.image) }))),
  // Tools: the built-in logos by name (an uploaded logo can replace any of them in the Studio)
  tools: keyed(tools.map((t) => ({ _type: "tool", name: t.name, mark: t.mark }))),
  // Experience (the roles are their own documents, below)
  experienceLabel: experienceSection.label,
  experienceHeadline: experienceSection.headline,
  experienceDescription: experienceSection.description,
  // Band
  bandLine: band.line,
  bandLineNarrow: band.narrowLines.join("\n"),
  bandCta: band.cta,
  // Contact and footer
  contactLabel: contactSection.label,
  contactHeadline: contactSection.headline,
  contactDescription: texts(contactSection.description),
  contactLinks: linkDocs(links.contact),
  footerLinks: linkDocs(links.footer),
  // Labels
  labels: { ...labels },
  // Search & sharing
  seoTitle: seoCopy.title,
  seoDescription: seoCopy.description,
  seoKeywords: texts(seoCopy.keywords),
  shareTags: seoCopy.shareTags,
});

projects.forEach((p, i) => {
  docs.push({
    _id: `project-${p.slug}`,
    _type: "project",
    title: p.title,
    slug: { _type: "slug", current: p.slug },
    order: i + 1,
    client: p.client,
    status: p.status,
    categories: p.categories,
    description: p.description,
    role: p.role,
    contribution: p.contribution,
    href: p.href,
    ...(p.image ? { cover: upload(p.image, p.imageAlt) } : {}),
    story: { ...p.story, screens: keyed(p.story.screens.map((s) => ({ _type: "screen", ...s }))) },
  });
});

experience.forEach((r, i) => {
  docs.push({ _id: `role-${i + 1}`, _type: "role", order: i + 1, ...r });
});

const out = resolve(root, "sanity/seed.ndjson");
writeFileSync(out, docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log(`Wrote ${docs.length} documents to sanity/seed.ndjson`);
