import type { Content, SiteContent } from "@/lib/content-merge";
import { site as builtInSite, specialisms, workPath, type Project } from "@/lib/content";

/**
 * Search and share data built from the content the pages show (lib/cms.ts), so search engines read what visitors
 * see once the Studio is in use. The title, description and keywords themselves are edited in the Studio
 * (Website → Search & sharing); their built-in text is `seoCopy` in lib/content.ts.
 *
 * The site's address is configuration, not content: it stays `site.url` in lib/content.ts.
 */

/** "Radhev R": the first and last name as set in the Studio (Website → Identity). */
export const fullNameOf = (s: Pick<SiteContent, "name">) => `${s.name.first} ${s.name.last}`;

const abs = (path: string) => new URL(path, builtInSite.url).toString();
const personId = `${builtInSite.url}/#person`;

/** The project as a CreativeWork, shared by the home page's `workExample` and the project's own page. */
const creativeWork = (p: Project) => ({
  "@type": "CreativeWork",
  "@id": `${abs(workPath(p))}#work`,
  name: p.title,
  description: p.story.seoDescription,
  url: abs(workPath(p)),
  ...(p.image ? { image: abs(p.image) } : {}),
  genre: p.categories,
  datePublished: p.story.year, // when it was published on Behance
  creator: { "@id": personId },
  // the full case study on Behance is the same work (left out when the project has no Behance link)
  ...(p.href ? { sameAs: p.href } : {}),
});

/**
 * Structured data for the home page: the site, the profile page, and the person it is about — role, region,
 * current employer, skills, profiles elsewhere (`sameAs`) and the selected work. Search engines use it to tie the
 * name to this site and to those profiles.
 */
export function homeJsonLd({ site, seo, portrait, projects, experience }: Pick<Content, "site" | "seo" | "portrait" | "projects" | "experience">) {
  const fullName = fullNameOf(site);
  const current = experience.find((r) => r.to === "Present");
  // the colour portrait kept for search, unless one has been uploaded in the Studio
  const image = /^https?:\/\//.test(portrait.src) ? portrait.src : abs("/radhev-portrait.webp");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${builtInSite.url}/#website`,
        url: abs("/"),
        name: fullName,
        description: seo.description,
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${builtInSite.url}/#profile`,
        url: abs("/"),
        name: seo.title,
        isPartOf: { "@id": `${builtInSite.url}/#website` },
        mainEntity: { "@id": personId },
        inLanguage: "en",
      },
      {
        "@type": "Person",
        "@id": personId,
        name: fullName,
        url: abs("/"),
        image,
        jobTitle: site.role,
        description: site.statement,
        email: `mailto:${site.email}`,
        address: { "@type": "PostalAddress", addressRegion: "Kerala", addressCountry: "IN" },
        ...(current ? { worksFor: { "@type": "Organization", name: current.company } } : {}),
        knowsAbout: [...specialisms.map((s) => s.title), "UI design", "UX design", "Figma", "Enterprise SaaS", "Dashboard design", "Usability testing", "Fintech"],
        sameAs: site.socials.map((s) => s.href),
        workExample: projects.map(creativeWork),
      },
    ],
  };
}

/**
 * Structured data for a project's page: the page, the work it is about (made by the Person defined on the home
 * page, linked by `@id`), and the breadcrumb back to the home page.
 */
export function workJsonLd(p: Project, site: Pick<SiteContent, "name">) {
  const fullName = fullNameOf(site);
  const url = abs(workPath(p));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: p.story.seoTitle,
        description: p.story.seoDescription,
        isPartOf: { "@id": `${builtInSite.url}/#website` },
        mainEntity: { "@id": `${url}#work` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        ...(p.image ? { primaryImageOfPage: abs(p.image) } : {}),
        inLanguage: "en",
      },
      { ...creativeWork(p), headline: p.title, keywords: p.categories.join(", "), inLanguage: "en" },
      // a stub of the home page's Person, so this page's graph is complete on its own
      { "@type": "Person", "@id": personId, name: fullName, url: abs("/") },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: fullName, item: abs("/") },
          { "@type": "ListItem", position: 2, name: p.title, item: url },
        ],
      },
    ],
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so no string can close the tag. */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
