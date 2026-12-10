import { collection, config, fields, singleton } from "@keystatic/core";
import { githubMode } from "./lib/keystaticMode";

/**
 * The admin's forms (open /keystatic while `npm run dev` runs). Each form below is one thing you can edit; the
 * content is saved as plain files in /content, and lib/cms.ts reads them. See CMS.md.
 *
 * Locally, edits are written straight to /content. On the live site they are saved to GitHub, which rebuilds the site
 * (lib/keystaticMode.ts).
 */

/** A list of paragraphs: add, remove and reorder them. */
const paragraphs = (label: string, itemLabel = "Paragraph") =>
  fields.array(fields.text({ label: itemLabel, multiline: true }), { label, itemLabel: (p) => p.value.slice(0, 60) || itemLabel });

/** A list of short words, such as tools or categories. */
const tags = (label: string) => fields.array(fields.text({ label: "Item" }), { label, itemLabel: (p) => p.value || "Item" });

export default config({
  storage: githubMode ? { kind: "github", repo: { owner: "Radhev1007", name: "Radhev-Portfolio" } } : { kind: "local" },
  ui: { brand: { name: "Radhev R · Website" } },

  singletons: {
    settings: singleton({
      label: "Site settings",
      path: "content/settings",
      format: "json",
      schema: {
        greeting: fields.text({ label: "Greeting", description: "The large line, e.g. “Hi, I’m Radhev”." }),
        tagline: fields.text({ label: "Tagline", multiline: true }),
        intro: fields.text({ label: "Intro", multiline: true, description: "Shown after the tagline, in the same paragraph." }),
        highlights: fields.array(fields.object({ value: fields.text({ label: "Value" }), label: fields.text({ label: "Label" }) }), {
          label: "Highlights",
          description: "The figures under the intro, e.g. “5 Years / of Experience”. Up to 4.",
          itemLabel: (p) => p.fields.value.value || "Highlight",
          validation: { length: { max: 4 } },
        }),
        resumeFile: fields.file({
          label: "Resume (PDF)",
          description: "Upload a PDF. When one is uploaded, the Download Resume buttons use it instead of the link below.",
          directory: "public/resume",
          publicPath: "/resume/",
        }),
        resume: fields.url({ label: "Resume link", description: "Used only when no PDF is uploaded above." }),
        aboutHeadline: fields.text({ label: "About headline" }),
        about: paragraphs("About paragraphs"),
        aboutClosing: fields.text({ label: "About closing line", multiline: true }),
        contactHeadline: fields.text({ label: "Contact headline" }),
        contactDescription: paragraphs("Contact paragraphs"),
        email: fields.text({ label: "Email" }),
        phone: fields.text({ label: "Phone" }),
        location: fields.text({ label: "Location", description: "Used in the site's search-engine profile data, e.g. “Kerala, India”." }),
        footerTagline: fields.text({ label: "Footer tagline", multiline: true, description: "The line at the left of the footer." }),
        shareImage: fields.image({
          label: "Social share image",
          description:
            "Shown when the site is shared on LinkedIn, WhatsApp, X or Slack. Use a PNG or JPG, 1200 × 630 px. Leave empty for the built-in card.",
          directory: "public/share",
          publicPath: "/share/",
        }),
      },
    }),
  },

  collections: {
    projects: collection({
      label: "Projects",
      slugField: "title",
      path: "content/projects/*",
      format: "json",
      schema: {
        title: fields.slug({ name: { label: "Title", validation: { isRequired: true } } }),
        order: fields.integer({ label: "Order", description: "Lower numbers come first." }),
        client: fields.text({ label: "Client" }),
        status: fields.select({
          label: "Status",
          description: "Mark self-initiated work as a concept.",
          options: [
            { label: "Project", value: "project" },
            { label: "Concept", value: "Concept" },
          ],
          defaultValue: "project",
        }),
        categories: tags("Categories"),
        description: fields.text({ label: "Description", multiline: true, validation: { isRequired: true } }),
        role: fields.text({ label: "Role" }),
        contribution: paragraphs("What I did", "Line"),
        href: fields.url({ label: "Behance link" }),
        cover: fields.image({ label: "Cover image", directory: "public/projects", publicPath: "/projects/" }),
        coverAlt: fields.text({ label: "Cover description for screen readers" }),
        story: fields.object(
          {
            seoTitle: fields.text({ label: "Search title" }),
            seoDescription: fields.text({ label: "Search description", multiline: true, validation: { length: { max: 170 } } }),
            published: fields.text({ label: "Published", description: "e.g. “Oct 2026”." }),
            year: fields.text({ label: "Year" }),
            tools: tags("Tools"),
            overview: paragraphs("Overview"),
            screens: fields.array(
              fields.object({ title: fields.text({ label: "Title" }), body: fields.text({ label: "Text", multiline: true }) }),
              { label: "Screens", itemLabel: (p) => p.fields.title.value || "Screen" },
            ),
            decisions: paragraphs("Design decisions", "Decision"),
            scope: fields.text({ label: "Scope", multiline: true }),
          },
          { label: "Project page" },
        ),
      },
    }),

    experience: collection({
      label: "Experience",
      slugField: "company",
      path: "content/experience/*",
      format: "json",
      schema: {
        company: fields.slug({ name: { label: "Company", validation: { isRequired: true } } }),
        title: fields.text({ label: "Job title", validation: { isRequired: true } }),
        location: fields.text({ label: "Location" }),
        from: fields.text({ label: "From", description: "e.g. “January 2025”." }),
        to: fields.text({ label: "To", description: "e.g. “Present”." }),
        order: fields.integer({ label: "Order", description: "Lower numbers come first; give the current job 1." }),
        summary: paragraphs("Summary"),
        points: paragraphs("Key contributions", "Contribution"),
      },
    }),

    posts: collection({
      label: "Blog posts",
      slugField: "title",
      path: "content/posts/*",
      format: { contentField: "body" },
      schema: {
        title: fields.slug({ name: { label: "Title", validation: { isRequired: true } } }),
        kind: fields.select({
          label: "Type",
          options: [
            { label: "Article", value: "Article" },
            { label: "Case study", value: "Case study" },
          ],
          defaultValue: "Article",
        }),
        publishedAt: fields.date({ label: "Published", validation: { isRequired: true }, defaultValue: { kind: "today" } }),
        excerpt: fields.text({
          label: "Summary",
          multiline: true,
          description: "Shown in the list and in search results.",
          validation: { length: { max: 200 } },
        }),
        cover: fields.image({ label: "Cover image", directory: "public/blog", publicPath: "/blog/" }),
        coverAlt: fields.text({ label: "Cover description for screen readers" }),
        body: fields.document({
          label: "Body",
          formatting: true,
          dividers: true,
          links: true,
          images: { directory: "public/blog", publicPath: "/blog/" },
        }),
      },
    }),
  },
});
