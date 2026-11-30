import { defineArrayMember, defineField, defineType } from "sanity";

const lines = (name: string, title: string, group?: string) =>
  defineField({ name, title, group, type: "array", of: [defineArrayMember({ type: "text", rows: 2 })] });

/** A project in Selected Work, with its own page at /work/[slug]. */
export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  groups: [
    { name: "card", title: "Card", default: true },
    { name: "page", title: "Project page" },
    { name: "look", title: "Look" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "card", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", group: "card", options: { source: "title", maxLength: 80 }, validation: (r) => r.required() }),
    defineField({ name: "order", title: "Order", type: "number", group: "card", description: "Lower numbers come first." }),
    defineField({ name: "client", type: "string", group: "card" }),
    defineField({ name: "status", type: "string", group: "card", options: { list: [{ title: "Concept", value: "Concept" }] }, description: "Mark self-initiated work as a concept." }),
    defineField({ name: "categories", type: "array", group: "card", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
    defineField({ name: "description", type: "text", rows: 3, group: "card", validation: (r) => r.required() }),
    defineField({ name: "role", type: "string", group: "card" }),
    lines("contribution", "What I did", "card"),
    defineField({ name: "href", title: "Behance link", type: "url", group: "card" }),
    defineField({
      name: "cover",
      title: "Cover image",
      type: "image",
      group: "card",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", title: "Description for screen readers", type: "string" })],
    }),
    defineField({
      name: "story",
      title: "Project page",
      type: "object",
      group: "page",
      fields: [
        defineField({ name: "seoTitle", title: "Search title", type: "string" }),
        defineField({ name: "seoDescription", title: "Search description", type: "text", rows: 2, validation: (r) => r.max(170) }),
        defineField({ name: "published", type: "string", description: "e.g. “Oct 2026”." }),
        defineField({ name: "year", type: "string" }),
        defineField({ name: "tools", type: "array", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
        lines("overview", "Overview"),
        defineField({
          name: "screens",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "screen",
              fields: [defineField({ name: "title", type: "string" }), defineField({ name: "body", type: "text", rows: 3 })],
            }),
          ],
        }),
        lines("decisions", "Design decisions"),
        defineField({ name: "scope", type: "text", rows: 2 }),
      ],
    }),
    defineField({
      name: "visual",
      type: "string",
      group: "look",
      initialValue: "dashboard",
      options: { list: ["dashboard", "analytics", "web", "tablet", "system"] },
    }),
    defineField({
      name: "palette",
      type: "object",
      group: "look",
      description: "Colours for the card's glow, as hex codes.",
      fields: [defineField({ name: "from", type: "string" }), defineField({ name: "to", type: "string" }), defineField({ name: "ink", type: "string" })],
    }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "client", media: "cover" } },
});
