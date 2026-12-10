# Managing the website

The site has its own admin, built with **Keystatic**. You edit text and pictures in simple forms; nothing here needs code.

## How it works, in plain words

- Every piece of content you can edit is saved as a small file in the `content/` folder (your projects, your jobs, your blog posts, your site settings). Pictures are saved in `public/`.
- The website reads those files. If a field is empty, the site shows the text built into `lib/content.ts`, so nothing ever shows up blank.
- Keystatic is only the editing screen on top of those files. There is no database and no outside service to pay for or to keep running.
- Because the files live in your GitHub repository, every change you save is kept in its history. Any mistake can be undone.

## Editing on your computer (works today)

1. Open a terminal in the project folder and run `npm run dev`.
2. Open **http://localhost:3000/keystatic**.
3. Pick **Projects**, **Experience**, **Blog posts** or **Site settings**, change what you want, and press **Save**.
4. The site on http://localhost:3000 shows the change straight away.

Nothing goes online until you publish the changes (see below).

## The sections

| Section | What you edit |
| --- | --- |
| **Site settings** | The hero greeting, tagline and intro, the four highlights, the résumé (upload a PDF, or keep a link), the About text, your contact details and location, the footer tagline, and the picture shown when the site is shared (PNG or JPG, 1200 × 630 px). |
| **Projects** | Each project card and its page: title, client, description, cover picture, what you did, tools, screens and design decisions. **Order** decides the position (1 comes first). |
| **Experience** | Each job: company, title, dates, summary and key contributions. Give the current job **Order** 1. |
| **Blog posts** | Articles and case studies, written in an editor with headings, lists, links and pictures. A post shows on the site once its **Published** date has arrived. |

## Putting changes on the live site

Changes saved on your computer are only files on your computer until they are published. To publish them, they are committed and pushed to GitHub; Vercel then rebuilds the site by itself (about a minute). Ask Claude to do this for you: "publish my content changes".

## Editing on the live site (not connected yet)

Later, you can edit from **www.radhev.in/keystatic** from any computer, signed in with GitHub; each save then goes to GitHub and rebuilds the site. This needs a one-time connection of Keystatic to your GitHub account, and until it is done the live `/keystatic` page stays closed on purpose, so nobody else can reach it.

The connection, when you want it: run `npm run dev` once with `NEXT_PUBLIC_KEYSTATIC_STORAGE=github` in `.env.local`, open `/keystatic`, and follow Keystatic's "Create GitHub App" steps. It prints four values; add them, plus `NEXT_PUBLIC_KEYSTATIC_STORAGE=github`, in Vercel → Settings → Environment Variables (the names are in `.env.example`), then redeploy.

## Good to know

- **Pictures:** Keystatic keeps each project's cover in `public/projects/<project name>/cover.jpg`, and blog pictures in `public/blog/<post name>/`. Use JPEG, PNG or WebP.
- **Fields left empty** keep the text from `lib/content.ts`, which is also where the menu, the approach steps, the tools and the section labels live.
- **Adding a new kind of field** (for example a new section) means editing `keystatic.config.tsx`; ask Claude for that.
