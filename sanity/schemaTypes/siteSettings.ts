import { defineArrayMember, defineField, defineType } from "sanity";

/** One document: the homepage hero, About, Contact copy and contact details. Empty fields keep the built-in text. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "about", title: "About" },
    { name: "contact", title: "Contact" },
  ],
  fields: [
    defineField({ name: "greeting", title: "Greeting", type: "string", group: "hero", description: "The large line, e.g. “Hi, I’m Radhev”." }),
    defineField({ name: "tagline", title: "Tagline", type: "text", rows: 2, group: "hero" }),
    defineField({ name: "intro", title: "Intro", type: "text", rows: 3, group: "hero", description: "Shown after the tagline, in the same paragraph." }),
    defineField({
      name: "highlights",
      title: "Highlights",
      type: "array",
      group: "hero",
      description: "The figures under the intro, e.g. “5 Years / of Experience”.",
      of: [
        defineArrayMember({
          type: "object",
          name: "highlight",
          fields: [
            defineField({ name: "value", type: "string", validation: (r) => r.required() }),
            defineField({ name: "label", type: "string", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
      validation: (r) => r.max(4),
    }),
    defineField({ name: "resume", title: "Resume link", type: "url", group: "hero" }),
    defineField({ name: "aboutHeadline", title: "About headline", type: "string", group: "about" }),
    defineField({ name: "about", title: "About paragraphs", type: "array", group: "about", of: [defineArrayMember({ type: "text", rows: 3 })] }),
    defineField({ name: "aboutClosing", title: "About closing line", type: "text", rows: 2, group: "about" }),
    defineField({ name: "contactHeadline", title: "Contact headline", type: "string", group: "contact" }),
    defineField({ name: "contactDescription", title: "Contact paragraphs", type: "array", group: "contact", of: [defineArrayMember({ type: "text", rows: 3 })] }),
    defineField({ name: "email", title: "Email", type: "string", group: "contact", validation: (r) => r.email() }),
    defineField({ name: "phone", title: "Phone", type: "string", group: "contact" }),
    defineField({ name: "location", title: "Location", type: "string", group: "contact" }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
