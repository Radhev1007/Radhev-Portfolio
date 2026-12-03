import { defineArrayMember, defineField, defineType, type StringRule } from "sanity";
import {
  about,
  aboutClosing,
  aboutSection,
  approachSection,
  band,
  contactSection,
  experienceSection,
  labels,
  portrait,
  seoCopy,
  site,
  workSection,
  type Labels,
} from "../../lib/content";

/**
 * One document, "Website": every word and picture on the site outside the project, experience and post lists, a tab
 * per part of the page. Each field shows the site's current text as its placeholder; leave it empty to keep that
 * text (lib/content-merge.ts). Lists replace the built-in list once they have an entry.
 */

/** Links may go to web pages, an email or a phone number, or a path on this site. */
const linkUrl = (r: StringRule) =>
  r.required().custom((v) =>
    typeof v === "string" && /^(https?:\/\/|mailto:|tel:|\/)/.test(v.trim()) ? true : "Use a full web address, mailto:, tel: or a path starting with /",
  );

const linkList = (name: string, title: string, group: string, description: string) =>
  defineField({
    name,
    title,
    type: "array",
    group,
    description,
    of: [
      defineArrayMember({
        type: "object",
        name: "link",
        fields: [
          defineField({ name: "label", type: "string", validation: (r) => r.required() }),
          defineField({ name: "url", title: "Link", type: "string", validation: linkUrl }),
        ],
        preview: { select: { title: "label", subtitle: "url" } },
      }),
    ],
  });

/** The logos the site draws itself (components/Hero/ToolStrip); anything else is an uploaded logo. */
const BUILT_IN_MARKS = ["figma", "photoshop", "jitter", "blender", "claude", "chatgpt", "hotjar", "html5", "css", "react"];

const SOCIAL_ICONS = ["behance", "dribbble", "pinterest", "linkedin"];

/** Labels: the title and fieldset of each word, in the order the Studio lists them. */
const LABEL_FIELDS: [keyof Labels, string, string][] = [
  ["menu", "Menu button", "menu"],
  ["navAbout", "About", "menu"],
  ["navWork", "Selected work", "menu"],
  ["navApproach", "Approach", "menu"],
  ["navExperience", "Experience", "menu"],
  ["navContact", "Contact", "menu"],
  ["navWriting", "Writing", "menu"],
  ["footerHome", "Home", "footer"],
  ["footerWork", "Selected work", "footer"],
  ["footerAbout", "About", "footer"],
  ["footerExperience", "Experience", "footer"],
  ["footerContact", "Contact", "footer"],
  ["footerNavTitle", "Navigation heading", "footer"],
  ["footerConnectTitle", "Connect heading", "footer"],
  ["backToTop", "Back to top", "footer"],
  ["rights", "Copyright line", "footer"],
  ["resumeCta", "Résumé button (hero)", "buttons"],
  ["exploreProject", "Project card link", "buttons"],
  ["behanceLink", "Behance link (project card)", "buttons"],
  ["keyContributions", "Experience: contributions heading", "buttons"],
  ["formName", "Name field", "form"],
  ["formEmail", "Email field", "form"],
  ["formMessage", "Message field", "form"],
  ["formSend", "Send button", "form"],
  ["formSending", "Send button while sending", "form"],
  ["formSent", "Thank-you message", "form"],
  ["caseBack", "Back link", "caseStudy"],
  ["caseProject", "“Project” before the number", "caseStudy"],
  ["caseRole", "Role", "caseStudy"],
  ["casePublished", "Published", "caseStudy"],
  ["caseDiscipline", "Discipline", "caseStudy"],
  ["caseTools", "Tools", "caseStudy"],
  ["caseAllScreens", "Behance link beside the cover", "caseStudy"],
  ["caseOverview", "Overview heading", "caseStudy"],
  ["caseContribution", "Contribution heading", "caseStudy"],
  ["caseScreens", "Screens heading", "caseStudy"],
  ["caseDecisions", "Decisions heading", "caseStudy"],
  ["caseBehanceTitle", "Behance section heading", "caseStudy"],
  ["caseBehanceHeadline", "Behance section headline", "caseStudy"],
  ["caseBehanceLead", "Behance section line ({title} = the project)", "caseStudy"],
  ["caseBehanceLink", "Behance section link", "caseStudy"],
  ["caseNext", "Next project", "caseStudy"],
  ["blogLabel", "Page label", "blog"],
  ["blogHeadline", "Headline", "blog"],
  ["blogDescription", "Search description", "blog"],
  ["blogEmpty", "When nothing is published", "blog"],
  ["notFoundLabel", "Page label", "notFound"],
  ["notFoundHeadline", "Headline", "notFound"],
  ["notFoundLead", "Line under it", "notFound"],
  ["notFoundHome", "Homepage link", "notFound"],
  ["notFoundWork", "Selected work link", "notFound"],
];

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Website",
  type: "document",
  groups: [
    { name: "identity", title: "Identity", default: true },
    { name: "hero", title: "Hero" },
    { name: "about", title: "About" },
    { name: "work", title: "Selected work" },
    { name: "approach", title: "Approach" },
    { name: "tools", title: "Tools" },
    { name: "experience", title: "Experience" },
    { name: "band", title: "Band" },
    { name: "contact", title: "Contact" },
    { name: "footer", title: "Footer" },
    { name: "labels", title: "Labels" },
    { name: "seo", title: "Search & sharing" },
  ],
  fields: [
    // Identity
    defineField({ name: "firstName", title: "First name", type: "string", group: "identity", placeholder: site.name.first }),
    defineField({ name: "lastName", title: "Last name", type: "string", group: "identity", placeholder: site.name.last }),
    defineField({ name: "brand", title: "Name as shown", type: "string", group: "identity", placeholder: site.brand, description: "The footer, the copyright line and the logo's label." }),
    defineField({ name: "role", type: "string", group: "identity", placeholder: site.role, description: "The footer, the share image and search results." }),
    defineField({ name: "statement", title: "One-line summary", type: "text", rows: 2, group: "identity", placeholder: site.statement, description: "For search engines (structured data); not shown on the page." }),
    defineField({ name: "footerTagline", title: "Footer tagline", type: "text", rows: 2, group: "identity", placeholder: site.tagline }),
    defineField({ name: "email", type: "string", group: "identity", placeholder: site.email, validation: (r) => r.email() }),
    defineField({ name: "phone", type: "string", group: "identity", placeholder: site.phone, description: "The “Let’s Talk” call link calls this number." }),
    defineField({ name: "location", type: "string", group: "identity", placeholder: site.location }),
    defineField({ name: "resume", title: "Résumé link", type: "url", group: "identity", placeholder: site.resume }),
    defineField({
      name: "socials",
      title: "Profiles",
      type: "array",
      group: "identity",
      description: "Shown as round icons in the hero (those with an icon).",
      of: [
        defineArrayMember({
          type: "object",
          name: "social",
          fields: [
            defineField({ name: "label", type: "string", validation: (r) => r.required() }),
            defineField({ name: "url", title: "Link", type: "url", validation: (r) => r.required() }),
            defineField({ name: "icon", type: "string", options: { list: SOCIAL_ICONS } }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        }),
      ],
    }),

    // Hero
    defineField({ name: "greeting", title: "Greeting", type: "string", group: "hero", placeholder: site.heroTitle.greeting }),
    defineField({ name: "tagline", title: "Tagline", type: "text", rows: 2, group: "hero", placeholder: site.heroTitle.tagline }),
    defineField({ name: "intro", title: "Intro", type: "text", rows: 3, group: "hero", placeholder: site.intro.join(" "), description: "Shown after the tagline, in the same paragraph." }),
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
    defineField({ name: "heroCta", title: "Main button", type: "string", group: "hero", placeholder: site.heroCtas.primary.label, description: "Scrolls to Selected work." }),
    defineField({
      name: "portrait",
      type: "image",
      group: "hero",
      description: "Shown as a dither; a tall picture about 1181 × 1331 fits the frame.",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", title: "Description for screen readers", type: "string", placeholder: portrait.alt })],
    }),

    // About
    defineField({ name: "aboutLabel", title: "Label", type: "string", group: "about", placeholder: aboutSection.label }),
    defineField({ name: "aboutHeadline", title: "Headline", type: "string", group: "about", placeholder: aboutSection.headline }),
    defineField({ name: "about", title: "Paragraphs", type: "array", group: "about", of: [defineArrayMember({ type: "text", rows: 3 })], description: `${about.length} paragraphs today.` }),
    defineField({ name: "aboutClosing", title: "Closing line", type: "text", rows: 2, group: "about", placeholder: aboutClosing }),

    // Selected work
    defineField({ name: "workLabel", title: "Label", type: "string", group: "work", placeholder: workSection.label }),
    defineField({ name: "workHeadline", title: "Headline", type: "string", group: "work", placeholder: workSection.headline }),
    defineField({ name: "workDescription", title: "Intro", type: "text", rows: 3, group: "work", placeholder: workSection.description }),
    linkList("workLinks", "Profile links", "work", "The pills under the intro; Behance and Dribbble today. The projects themselves are under Projects."),

    // Approach
    defineField({ name: "approachLabel", title: "Label", type: "string", group: "approach", placeholder: approachSection.label }),
    defineField({ name: "approachHeadline", title: "Headline", type: "string", group: "approach", placeholder: approachSection.headline }),
    defineField({ name: "approachDescription", title: "Intro", type: "text", rows: 3, group: "approach", placeholder: approachSection.description }),
    defineField({
      name: "approachSteps",
      title: "Steps",
      type: "array",
      group: "approach",
      description: "Each step's picture follows the pointer while its row is hovered.",
      of: [
        defineArrayMember({
          type: "object",
          name: "step",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "body", type: "text", rows: 2 }),
            defineField({ name: "image", title: "Picture", type: "image" }),
          ],
          preview: { select: { title: "title", subtitle: "body", media: "image" } },
        }),
      ],
    }),

    // Tools
    defineField({
      name: "tools",
      type: "array",
      group: "tools",
      description: "The logos drifting under the hero. Pick a built-in logo, or upload one (square, at least 64 px).",
      of: [
        defineArrayMember({
          type: "object",
          name: "tool",
          fields: [
            defineField({ name: "name", type: "string", validation: (r) => r.required() }),
            defineField({ name: "mark", title: "Built-in logo", type: "string", options: { list: BUILT_IN_MARKS } }),
            defineField({ name: "logo", title: "Or upload a logo", type: "image" }),
          ],
          preview: { select: { title: "name", subtitle: "mark", media: "logo" } },
        }),
      ],
    }),

    // Experience
    defineField({ name: "experienceLabel", title: "Label", type: "string", group: "experience", placeholder: experienceSection.label }),
    defineField({ name: "experienceHeadline", title: "Headline", type: "string", group: "experience", placeholder: experienceSection.headline }),
    defineField({ name: "experienceDescription", title: "Intro", type: "text", rows: 3, group: "experience", placeholder: experienceSection.description, description: "The roles themselves are under Experience." }),

    // Band
    defineField({ name: "bandLine", title: "Line in stars", type: "string", group: "band", placeholder: band.line }),
    defineField({ name: "bandLineNarrow", title: "Line on phones", type: "text", rows: 2, group: "band", placeholder: band.narrowLines.join("\n"), description: "One row per line." }),
    defineField({ name: "bandCta", title: "Call button", type: "string", group: "band", placeholder: band.cta, description: "Calls the phone number under Identity." }),

    // Contact
    defineField({ name: "contactLabel", title: "Label", type: "string", group: "contact", placeholder: contactSection.label }),
    defineField({ name: "contactHeadline", title: "Headline", type: "string", group: "contact", placeholder: contactSection.headline }),
    defineField({ name: "contactDescription", title: "Paragraphs", type: "array", group: "contact", of: [defineArrayMember({ type: "text", rows: 3 })] }),
    linkList("contactLinks", "Links under the form", "contact", "Email, LinkedIn, Behance and the résumé today."),

    // Footer
    linkList("footerLinks", "Connect links", "footer", "Email, LinkedIn and Behance today. The footer's other words are under Labels."),

    // Labels
    defineField({
      name: "labels",
      title: "Labels",
      type: "object",
      group: "labels",
      description: "Every other word on the site. Empty keeps the word shown greyed.",
      options: { collapsible: false },
      fieldsets: [
        { name: "menu", title: "Menu", options: { collapsible: true, collapsed: false } },
        { name: "footer", title: "Footer", options: { collapsible: true, collapsed: true } },
        { name: "buttons", title: "Buttons and links", options: { collapsible: true, collapsed: true } },
        { name: "form", title: "Contact form", options: { collapsible: true, collapsed: true } },
        { name: "caseStudy", title: "Project pages", options: { collapsible: true, collapsed: true } },
        { name: "blog", title: "Writing (blog)", options: { collapsible: true, collapsed: true } },
        { name: "notFound", title: "Page not found", options: { collapsible: true, collapsed: true } },
      ],
      fields: LABEL_FIELDS.map(([name, title, fieldset]) =>
        defineField({ name, title, type: "string", fieldset, placeholder: labels[name] }),
      ),
    }),

    // Search & sharing
    defineField({ name: "seoTitle", title: "Search title", type: "string", group: "seo", placeholder: seoCopy.title }),
    defineField({ name: "seoDescription", title: "Search description", type: "text", rows: 3, group: "seo", placeholder: seoCopy.description, validation: (r) => r.max(170).warning("Search results cut descriptions after about 160 characters.") }),
    defineField({ name: "seoKeywords", title: "Keywords", type: "array", group: "seo", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
    defineField({ name: "shareTags", title: "Share image tags", type: "string", group: "seo", placeholder: seoCopy.shareTags, description: "The line along the bottom of the picture shown when the site is shared." }),
  ],
  preview: { prepare: () => ({ title: "Website" }) },
});
