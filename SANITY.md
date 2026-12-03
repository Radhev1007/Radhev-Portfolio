# Making the site dynamic: one-time setup

The code is ready; three accounts connect it. Until each is set up, that part of the site keeps working as before
(built-in content, a form that tells visitors to email instead).

## 1. Sanity: edit content at radhev.in/studio

1. Create a free project at **sanity.io/manage** (sign in with Google or GitHub). Dataset: `production`.
2. In the project, **API → CORS origins**, add `http://localhost:3000` and `https://www.radhev.in`, both with
   **Allow credentials** ticked.
3. Add to Vercel (Settings → Environment Variables) and to `.env.local`:
   - `NEXT_PUBLIC_SANITY_PROJECT_ID` = the project ID shown on sanity.io/manage
   - `NEXT_PUBLIC_SANITY_DATASET` = `production`
4. Copy the current site into Sanity, so the Studio starts with what the site shows today:
   ```bash
   npm run sanity:seed
   npx sanity login
   npx sanity dataset import sanity/seed.ndjson production --replace
   ```
5. Redeploy. Open **radhev.in/studio**, sign in, and edit **Website**, **Projects**, **Experience** and **Posts**.

Run step 4 once. Running it again later puts the seed back with `--replace`, overwriting the Website document,
projects and experience as edited in the Studio (posts are not in the seed).

### Instant updates (recommended)

Without this, published changes show within an hour. With it, on the next page load.

1. Make up a long random string and add it to Vercel as `SANITY_REVALIDATE_SECRET`.
2. sanity.io/manage → **API → Webhooks → Create webhook**:
   - URL: `https://www.radhev.in/api/revalidate`
   - Dataset: `production`; Trigger on: Create, Update, Delete
   - Projection: `{_type}`; HTTP method: POST
   - Secret: the same string

## 2. Resend: the contact form

1. Create a free account at **resend.com** with the email that should receive messages.
2. **API Keys → Create** and add it to Vercel as `RESEND_API_KEY`. Redeploy.
3. Messages now arrive from `onboarding@resend.dev`. To send from your own domain, **Domains → Add**
   `radhev.in`, add the DNS records it lists, then set `CONTACT_FROM_EMAIL` to e.g. `Portfolio <hello@radhev.in>`.

## 3. Visitor stats

Already on. Vercel → the project → **Analytics** (visits, pages, countries) and **Speed Insights** (loading
scores from real visitors). Enable each once in the dashboard if it asks.

## What is editable

Every word and image the site shows. **Website** is one document with a tab per part of the page:

| Studio | On the site |
| --- | --- |
| Website → Identity | Name, role, footer tagline, email, phone, location, résumé link, social profiles (Behance, Dribbble, Pinterest, LinkedIn icons) |
| Website → Hero | Greeting, tagline, intro, the four figures, the button, the portrait |
| Website → About | Section label, headline, paragraphs, closing line |
| Website → Selected work | Section label, headline, description, the links under it |
| Website → Approach | Section label, headline, description, the steps with their images |
| Website → Tools | The strip of tool logos: a built-in mark or an uploaded logo |
| Website → Experience | Section label, headline, description |
| Website → Band | The "Let's work together" line (and its two-line phone version), its button |
| Website → Contact | Section label, headline, paragraphs, the contact links |
| Website → Footer | The Connect links |
| Website → Labels | The small words: menu and footer links, buttons, form fields and messages, case study headings, blog and page-not-found text |
| Website → Search & sharing | Page title, description, keywords, share tags |
| Projects | Selected work and each `/work/...` page, with cover images |
| Experience | The Experience accordion |
| Posts | `/blog` and `/blog/...` (articles and case studies) |

How the built-in content and the Studio combine:

- An **empty field** keeps the built-in text from `lib/content.ts`; the Studio shows that text greyed out in the field.
- A **list** (profiles, links, figures, steps, tools) replaces the built-in one as a whole once it has one complete
  item. The seed fills every list, so each starts as the site shows it today.
- A new **email** (Identity) shows up everywhere it is used: the menu, the email links (while those link lists are
  left to the built-in ones), and where the form sends messages.

Still in code: the design (colours, type, layout, motion), the game, the site's address (`site.url` in
`lib/content.ts`), and the form's destination when `CONTACT_TO_EMAIL` is set.
