import { defineArrayMember, defineField, defineType } from "sanity";

/** A blog post or case study, at /blog/[slug]. */
export const post = defineType({
  name: "post",
  title: "Post",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title", maxLength: 96 }, validation: (r) => r.required() }),
    defineField({ name: "kind", title: "Type", type: "string", initialValue: "Article", options: { list: ["Article", "Case study"], layout: "radio" } }),
    defineField({ name: "publishedAt", title: "Published", type: "datetime", initialValue: () => new Date().toISOString(), validation: (r) => r.required() }),
    defineField({ name: "excerpt", title: "Summary", type: "text", rows: 3, description: "Shown in the list and in search results.", validation: (r) => r.max(200) }),
    defineField({
      name: "cover",
      title: "Cover image",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", title: "Description for screen readers", type: "string" })],
    }),
    defineField({
      name: "body",
      type: "array",
      of: [
        defineArrayMember({ type: "block" }),
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", title: "Description for screen readers", type: "string" }),
            defineField({ name: "caption", type: "string" }),
          ],
        }),
      ],
    }),
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "kind", media: "cover" } },
});
