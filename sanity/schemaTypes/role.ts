import { defineArrayMember, defineField, defineType } from "sanity";

/** A job in Experience. Shown newest first by start order. */
export const role = defineType({
  name: "role",
  title: "Experience",
  type: "document",
  fields: [
    defineField({ name: "company", type: "string", validation: (r) => r.required() }),
    defineField({ name: "title", title: "Job title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "location", type: "string" }),
    defineField({ name: "from", type: "string", description: "e.g. “January 2025”." }),
    defineField({ name: "to", type: "string", description: "e.g. “Present”." }),
    defineField({ name: "order", type: "number", description: "Lower numbers come first; give the current job 1." }),
    defineField({ name: "summary", type: "array", of: [defineArrayMember({ type: "text", rows: 3 })] }),
    defineField({ name: "points", title: "Key contributions", type: "array", of: [defineArrayMember({ type: "text", rows: 2 })] }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "company", subtitle: "title" } },
});
