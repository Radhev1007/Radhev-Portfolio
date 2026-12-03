/**
 * The Studio-to-page merge (lib/content-merge.ts): every field falls back on its own, lists switch over as a whole,
 * and nothing the Studio leaves empty changes what the site shows.
 *
 *   npm run test:content
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import * as builtIn from "../../lib/content.ts";
import { mergeContent, type SettingsDoc } from "../../lib/content-merge.ts";

/** A stand-in for Sanity's image URL builder: the asset id, sized. */
const imageUrl = (img: { asset?: { _ref?: string } } | null | undefined, width: number) =>
  img?.asset?._ref ? `https://cdn.sanity.io/${img.asset._ref}?w=${width}` : undefined;

const merge = (settings: SettingsDoc | null, extra: Partial<Parameters<typeof mergeContent>[0]> = {}) =>
  mergeContent({ builtIn, settings, projectDocs: null, roleDocs: null, imageUrl, ...extra });

test("with nothing in the Studio, the site shows exactly its built-in content", () => {
  const c = merge(null);
  assert.deepEqual(c.site.heroTitle, builtIn.site.heroTitle);
  assert.equal(c.site.email, builtIn.site.email);
  assert.deepEqual(c.projects, builtIn.projects);
  assert.deepEqual(c.experience, builtIn.experience);
  assert.deepEqual(c.approach, builtIn.approach);
  assert.deepEqual(c.tools, builtIn.tools);
  assert.deepEqual(c.labels, builtIn.labels);
  assert.deepEqual(c.band, builtIn.band);
  assert.equal(c.portrait.src, builtIn.portrait.src);
  assert.equal(c.seo.title, builtIn.seoCopy.title);
  assert.deepEqual(c.workSection, builtIn.workSection);
  assert.deepEqual(c.aboutSection, builtIn.aboutSection);
  assert.deepEqual(c.contactLinks, builtIn.defaultLinks(builtIn.site).contact);
  assert.deepEqual(
    c.nav.map((n) => n.label),
    ["About", "Selected Work", "Approach", "Experience", "Contact"],
  );
  assert.deepEqual(
    c.footerNav.map((n) => n.label),
    ["Home", "Selected Work", "About", "Experience", "Contact"],
  );
});

test("an empty Studio document is the same as none", () => {
  assert.deepEqual(merge({}), merge(null));
});

test("a text field overrides on its own; blank or whitespace keeps the built-in text", () => {
  const c = merge({ greeting: "Hello", tagline: "   ", workHeadline: "My work", workLabel: "" });
  assert.equal(c.site.heroTitle.greeting, "Hello");
  assert.equal(c.site.heroTitle.tagline, builtIn.site.heroTitle.tagline);
  assert.equal(c.workSection.headline, "My work");
  assert.equal(c.workSection.label, builtIn.workSection.label);
  assert.equal(c.workSection.description, builtIn.workSection.description);
});

test("labels override one by one, and the menu and footer follow them", () => {
  const c = merge({ labels: { navWork: "Work", footerHome: "Top", formSend: "" } });
  assert.equal(c.labels.navWork, "Work");
  assert.equal(c.labels.formSend, builtIn.labels.formSend);
  assert.equal(c.nav.find((n) => n.id === "work")?.label, "Work");
  assert.equal(c.footerNav.find((n) => n.target === "home")?.label, "Top");
});

test("a new email carries into the default contact and footer links", () => {
  const c = merge({ email: "hi@example.com" });
  assert.equal(c.site.email, "hi@example.com");
  assert.equal(c.contactLinks[0].href, "mailto:hi@example.com");
  assert.equal(c.footerLinks[0].href, "mailto:hi@example.com");
});

test("link lists switch over as a whole, skipping half-filled entries", () => {
  const c = merge({ contactLinks: [{ label: "Call", url: "tel:+1" }, { label: "No link" }, { url: "https://x.test" }] });
  assert.deepEqual(c.contactLinks, [{ label: "Call", href: "tel:+1" }]);
  // a list with no usable entry keeps the built-in one
  assert.deepEqual(merge({ footerLinks: [{ label: "" }] }).footerLinks, builtIn.defaultLinks(builtIn.site).footer);
});

test("images: an uploaded portrait, approach picture or tool logo becomes a sized CDN URL", () => {
  const c = merge({
    portrait: { asset: { _ref: "image-portrait" }, alt: "Me" },
    approachSteps: [{ title: "Listen", body: "First", image: { asset: { _ref: "image-step" } } }, { title: "No picture" }],
    tools: [{ name: "Notion", logo: { asset: { _ref: "image-notion" } } }, { name: "Figma", mark: "figma" }, { name: "Nothing" }],
  });
  assert.deepEqual(c.portrait, { src: "https://cdn.sanity.io/image-portrait?w=1200", alt: "Me" });
  assert.deepEqual(c.approach, [
    { title: "Listen", body: "First", image: "https://cdn.sanity.io/image-step?w=800" },
    { title: "No picture", body: "", image: "" },
  ]);
  // a tool needs a built-in mark or an uploaded logo; one with neither is left out
  assert.deepEqual(c.tools.map((t) => t.name), ["Notion", "Figma"]);
  assert.equal(c.tools[0].logo, "https://cdn.sanity.io/image-notion?w=128");
});

test("the band: a new line without its own phone break shows as one line on phones", () => {
  assert.deepEqual(merge({ bandLine: "Say hello" }).band.narrowLines, ["Say hello"]);
  assert.deepEqual(merge({ bandLine: "Say hello", bandLineNarrow: "Say\nhello\n" }).band.narrowLines, ["Say", "hello"]);
  assert.deepEqual(merge({ bandCta: "Call me" }).band, { ...builtIn.band, cta: "Call me" });
});

test("profiles: entries without a label or link are skipped; with none usable the built-in ones stay", () => {
  const c = merge({ socials: [{ label: "GitHub", url: "https://github.com/me", icon: "" }, { label: "Half" }] });
  assert.deepEqual(c.site.socials, [{ label: "GitHub", href: "https://github.com/me", icon: "" }]);
  assert.deepEqual(merge({ socials: [] }).site.socials, builtIn.site.socials);
});

test("projects and roles from the Studio replace the built-in lists, numbered in order", () => {
  const c = merge(null, {
    projectDocs: [{ title: "One", slug: "one", cover: { asset: { _ref: "image-cover" } } }, { slug: "two" }],
    roleDocs: [{ company: "Acme", title: "Designer" }],
  });
  assert.deepEqual(c.projects.map((p) => [p.number, p.title, p.slug]), [["01", "One", "one"], ["02", "Untitled project", "two"]]);
  assert.equal(c.projects[0].image, "https://cdn.sanity.io/image-cover?w=2000");
  assert.equal(c.projects[1].image, undefined);
  assert.equal(c.experience[0].company, "Acme");
  assert.deepEqual(c.experience[0].points, []);
});

test("search text overrides field by field", () => {
  const c = merge({ seoTitle: "New title", seoKeywords: ["one", " ", "two"] });
  assert.equal(c.seo.title, "New title");
  assert.equal(c.seo.description, builtIn.seoCopy.description);
  assert.deepEqual(c.seo.keywords, ["one", "two"]);
});
