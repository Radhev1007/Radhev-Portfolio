/**
 * Writes the site's current content (lib/content.ts) as a Sanity import file, so the Studio starts with exactly
 * what the site shows today instead of empty forms. Project covers are uploaded from public/projects.
 *
 *   npm run sanity:seed                       → writes sanity/seed.ndjson
 *   npx sanity dataset import sanity/seed.ndjson production --replace
 *
 * Re-running the import with --replace puts these documents back as they are in lib/content.ts.
 */
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { about, aboutClosing, aboutSection, contactSection, experience, projects, site } from "../lib/content.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let k = 0;
const key = () => `k${(k++).toString(36)}`;
const keyed = <T extends object>(items: T[]) => items.map((it) => ({ _key: key(), ...it }));
const texts = (items: readonly string[]) => [...items];

const docs: object[] = [];

docs.push({
  _id: "siteSettings",
  _type: "siteSettings",
  greeting: site.heroTitle.greeting,
  tagline: site.heroTitle.tagline,
  intro: site.intro.join(" "),
  highlights: keyed(site.highlights.map((h) => ({ _type: "highlight", value: h.value, label: h.label }))),
  resume: site.resume,
  aboutHeadline: aboutSection.headline,
  about: texts(about),
  aboutClosing,
  contactHeadline: contactSection.headline,
  contactDescription: texts(contactSection.description),
  email: site.email,
  phone: site.phone,
  location: site.location,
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
    ...(p.image
      ? { cover: { _type: "image", alt: p.imageAlt, _sanityAsset: `image@${pathToFileURL(resolve(root, "public", p.image.replace(/^\//, ""))).href}` } }
      : {}),
    story: { ...p.story, screens: keyed(p.story.screens.map((s) => ({ _type: "screen", ...s }))) },
    visual: p.visual,
    palette: p.palette,
  });
});

experience.forEach((r, i) => {
  docs.push({ _id: `role-${i + 1}`, _type: "role", order: i + 1, ...r });
});

const out = resolve(root, "sanity/seed.ndjson");
writeFileSync(out, docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log(`Wrote ${docs.length} documents to sanity/seed.ndjson`);
