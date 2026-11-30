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
5. Redeploy. Open **radhev.in/studio**, sign in, and edit **Site settings**, **Projects**, **Experience** and **Posts**.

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

| Studio | On the site |
| --- | --- |
| Site settings | Hero greeting, tagline, intro, figures, resume link; About text; Contact text, email, phone, location |
| Projects | Selected work and each `/work/...` page, with cover images |
| Experience | The Experience accordion |
| Posts | `/blog` and `/blog/...` (articles and case studies) |

Empty fields keep the built-in text from `lib/content.ts`. Approach, tools and the nav stay in code.
