# Portfolio

The portfolio of Radhev R (www.radhev.in), built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion,
GSAP and Lenis. Content comes from Sanity when it is connected and from `lib/content.ts` otherwise; the contact form
sends through Resend; Vercel hosts it. A few visuals run on the GPU, all loaded only in the browser and skipped for
touch screens or reduced motion where noted: the glass cursor and the project-cover ripple (WebGL), the dithered
portrait (WebGL), the "Let's work together" star field (WebGPU, with a text fallback), and the RC Crawler game
(three.js, in its own frame).

## Typography

One typeface, Host Grotesk, self-hosted through `next/font` in `app/(site)/layout.tsx`. Hierarchy comes from size and
the greys in `styles/globals.css`, not from weights or other families.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
npm run test:game  # RC Crawler unit tests
npm run test:content  # how Studio content and the built-in content combine
```

Node was installed locally at `~/.local/node` for this project. Add it to your PATH with `export PATH=$HOME/.local/node/bin:$PATH`.

Settings and secrets are listed in `.env.example`; the one-time setup of Sanity, Resend and Vercel Analytics is in
`SANITY.md`. Without them the site runs on its built-in content and the form asks visitors to email instead.

## Architecture

```
app/
  (site)/                 the public site: layout (header, footer, cursor), home, /work/[slug], /blog, 404
  studio/                 Sanity Studio at /studio (its own root layout)
  api/contact/            the contact form → Resend, with spam and rate guards
  api/revalidate/         Sanity's publish webhook → refreshes the cached content
  robots.ts, sitemap.ts
components/
  Navigation/             header and menu, Logo, useSectionNav (section links shared with the footer)
  Footer/
  Hero/                   the opening screen: Portrait, SocialLinks, ToolStrip
  About/ Projects/ Approach/ Experience/ FloatBand/ Contact/
                          the homepage sections, in page order
  CaseStudy/ Blog/        the /work/[slug] page and the post body
  Section/                shared building blocks: Section (rail-and-column section), Parts (Headline, Lead,
                          CopySection, linkClass), BackLink, cta.ts (the CTA pill's StarBorder settings)
  Animations/             Reveal, TextReveal, Arrow
  Cursor/                 the glass cursor (wraps effects/FluidGlass)
  Providers/SmoothScroll  Lenis, and scrolling to sections below the fixed header
  Garage/                 the RC Crawler launcher and full-screen frame
  effects/                third-party visual components, adapted: React Bits (StarBorder, SlingButton, Magnet,
                          ScrollReveal, ScrollFloat, FluidGlass, DitherVeil, RippleDistortion) and vgpu's
                          SpiralGalaxy. Lowercase because it is a group, not a component; site code stays outside it.
lib/
  content.ts              the built-in content and its types
  content-merge.ts        combines Studio content with content.ts, field by field (no I/O, tested)
  cms.ts                  reads Sanity and hands it to content-merge.ts
  seo.ts                  titles, descriptions and JSON-LD
  format.ts               dates as the site writes them
  motion.ts hooks.ts
sanity/                   Sanity client, image URLs and schemas
styles/globals.css        design tokens and the site's own utilities (below)
public/rc-crawler/        the game (static files); multiplayer-server/ is its separately deployed server
```

### Styles

Tokens live in the `@theme` block of `styles/globals.css`, so Tailwind turns each into utilities:

| Token | Utilities | What it is |
| --- | --- | --- |
| `--color-primary` | `bg-primary`, `fill-primary`, `border-primary`… | the brand colour, #d1fe17: the logo's foot and the social icons' hover (also `PRIMARY` in `lib/theme-config.ts`, and written into `app/icon.svg`) |
| `--text-ui`, `--text-h1`, `--text-chip` | `text-ui`, `text-h1`, `text-chip` | body (15px → 14px), headline (24px → 30px), chip sizes |
| `--spacing-header` | `h-header`, `top-header`, `scroll-mt-header` | the fixed header's height (67px) |
| `--spacing-page-top` | `pt-page-top` | space above a page's opening heading |

Beside them, the site's own utilities name what the pages repeat:

| Utility | Use |
| --- | --- |
| `frame` | the page frame: gutter, centred, up to 1920px |
| `rail` | the two-column grid: a 28.5% left rail beside the wide column from desktop up |
| `label` | the grey rail label |
| `headline` | the headline every section, page and card opens with |
| `gutter` | the side padding alone |

Change the header's height, the frame or the column split in one place there, not in the components.

### Accessibility

Semantic landmarks, a skip link, visible focus rings, a keyboard-operable menu (Escape closes it; on phones it is a
modal that keeps focus inside), and labelled images. `prefers-reduced-motion` turns off smooth scrolling, the custom
cursor, the cover ripple and the transform animations. Without JavaScript every page still shows its content.

## RC Crawler multiplayer

The garage game (`public/rc-crawler`) has optional online multiplayer (up to 20 players) and voice chat. It needs
a separately deployed Node server in `multiplayer-server/`; see `multiplayer-server/README.md`. Set
`NEXT_PUBLIC_RC_MULTIPLAYER_URL` (see `.env.example`) to that server's `wss://` URL. Without it, the game and
the rest of the site work as before and the Multiplayer screen says no server is configured.

## RC Crawler vehicle bodies

Besides the SCX30 Wrangler shell, players can pick a hard body for the same RC chassis (title screen or
Settings; other players see it in multiplayer). Tyres, axles and handling are identical for every body.

| Body | Model | Licence |
| --- | --- | --- |
| `assets/vehicles/bronco.glb` | [“2022 Ford Bronco”](https://sketchfab.com/3d-models/2022-ford-bronco-9eda0b20a8454f7b936ac2a393d82e8f) by tonielpro520 | CC BY 4.0 |
| `assets/vehicles/cruiser.glb` | [“Older Matte Land Cruiser”](https://sketchfab.com/3d-models/older-matte-land-cruiser-6fc05e37e8174446884981282dbc7a0d) by jtressle | CC BY 4.0 |

Both are adapted: the Bronco is kept as modelled, its own wheels (tyres and alloys in black) turning on the RC
hubs; the Land Cruiser loses its wheels and running gear, is simplified and has its underside darkened. Geometry
and textures are recompressed. The game credits them in Settings and Controls. `tools/rc-bodies.mjs` rebuilds a
body from the downloaded model (usage at the top of the file); its wheel positions go into
`public/rc-crawler/src/vehicles/bodies.js`.

## RC Crawler forest

Every terrain except Desert Ridge is dressed with real tree, plant and log models instead of procedural ones:
pines, young firs and spruces, bushes, grass tufts and fallen logs, placed where the game always placed its
vegetation.
The log model is also the logs' collision shape, so the truck climbs what you see.

| Asset | Model | Licence |
| --- | --- | --- |
| `assets/forest/kit.glb` (trees, plants) | [“a forest (3) with a road at night for game”](https://sketchfab.com/3d-models/a-forest-3-with-a-road-at-night-for-game-61f8c7817fe6457fb26e4814cfc48a3f) by dasy444 | CC BY 4.0 |
| `assets/forest/kit.glb` (log) | [“Logs”](https://sketchfab.com/3d-models/logs-54d0c962a0e24dadb2c01477fd4741f9) by Kathrin&Christian | CC BY 4.0 |
| `assets/forest/kit.glb` (pine2, slim2, spruce) | [“The landscape is a forest in the mountains”](https://sketchfab.com/3d-models/the-landscape-is-a-forest-in-the-mountains-27b7e06431f244ef84e28bada7560c98) by dasy444 | Sketchfab Standard |

All are adapted: one of each repeated part taken out and instanced, textures recompressed (the mountain forest's
rocks and ground are one baked mesh and aren't used). The game credits them in Controls. `tools/rc-forest.mjs` rebuilds the kit from the downloaded models (usage at the top of the file).

## Editing the content

Once Sanity is connected (`SANITY.md`), edit at **/studio**: the **Website** document (every section's words and
images, the tools strip, the menu, footer and form labels, search and sharing), projects, experience and posts. Any
field left empty keeps the built-in text from **`lib/content.ts`**; `lib/content-merge.ts` combines the two field by
field and `npm run test:content` checks it. Project covers go in `public/projects/` for built-in projects, or are
uploaded in the Studio.
