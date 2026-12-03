# Full audit: radhev.in portfolio

**Date:** 3 Dec 2026
**Mode:** Repo health, plus a live-site test of https://www.radhev.in
**Source:** `main` at `d38f7a6`. Fixes are on the local branch `audit-fixes`, uncommitted. A second pass restructured the code without changing what visitors see (see **Structure refinement**).
**Scope:**
- The Next.js site: `app/`, `components/`, `lib/`, `sanity/`, `styles/`
- The RC Crawler game: `public/rc-crawler/`
- Its multiplayer server: `multiplayer-server/`

**Lenses:** 10 of 10. Backend was read as the Node API routes and the Colyseus server; there is no Rust/Tauri.

---

## Verdict: approve with changes (the changes are made on `audit-fixes`)

The site is well made. The content model is careful, components are documented, and the type check and 103 tests were already passing.

What needed fixing:
- **Security:** a framework release with a critical advisory, and a way for one crafted link to run script on the site's origin through the game.
- **Navigation:** broken outside the homepage.
- **Hidden content:** page content was hidden until JavaScript ran.
- **The CMS:** it is built but not connected in production.
- **Performance:** the visual effects never rest.

Every Critical and High item is fixed on the branch except two, which need your accounts or a design decision:
- connect Sanity (H4);
- the glass cursor's idle drift (H8).

## Verdict by lens

| # | Lens | Verdict | Main findings |
|---|------|---------|---------------|
| 1 | Design engineer | Approve with changes | One token system, applied consistently; ~20 dead utilities and tokens; CTA focus ring near-invisible |
| 2 | UX engineer | Needs rework → fixed | Footer and menu navigation broken off the homepage; sections land 67px low; empty blog in the menu; bare 404 |
| 3 | Frontend engineer | Approve with changes | Two animation libraries shipped; content hidden until hydration; CMS fields not used everywhere |
| 4 | Backend engineer | Needs rework → fixed | Contact API guard bypass; one malformed message could crash the multiplayer server |
| 5 | Structural engineer | Approve with changes | Clear folders; duplicated CTA, nav and link logic; README describes deleted components |
| 6 | Repo maintainer | Approve with changes | Dead components, hooks and helpers; outdated docs |
| 7 | Production readiness | Needs rework → partly fixed | Vulnerable Next.js; Sanity not connected; contact email delivery unverified |
| 8 | DX engineer | Approve | Setup docs (`SANITY.md`, `.env.example`) are good; README fixed |
| 9 | Performance engineer | Approve with changes | Cursor renders every frame forever; duplicate motion library (−54 KB home JS now); idle loops |
| 10 | Accessibility engineer | Approve with changes | Focus ring contrast; phone menu not modal; no-JS blank page; small targets |

## Cross-cutting concerns

| Concern | Flagged by | Root cause | Unified fix |
|---|---|---|---|
| Content only partly driven by the CMS | Frontend, UX, Production | The layout chrome, JSON-LD and "Let's Talk" read `lib/content.ts` directly | The layout reads `getContent()` and passes it down; `homeJsonLd(content)` *(done)* |
| Nothing visible until JavaScript runs | Frontend, Perf, A11y, SEO | framer-motion `initial` states are server-rendered at `opacity:0`, on every page via `template.tsx` | CSS page fade plus a `<noscript>` reveal *(done)* |
| Effects that never stop | Perf, A11y | React Bits defaults (`spin`, `idle`, continuous loops) left on | Pass the defaults the site actually uses; pause idle loops *(partly done)* |
| Section navigation logic copied in 3 places | UX, Structural | Header, footer and scroll provider each did their own version | `useSectionNav` and one `sectionTop()` measure *(done)* |

---

## Issue register

**Status:** ✅ fixed on `audit-fixes` · 🟡 partly fixed · ⬜ recommended, not changed

### Critical

| ID | Area | Issue and evidence | Impact | Fix | Status |
|---|---|---|---|---|---|
| C1 | Security | **Next.js 16.3.6 has 16 advisories.** These include GHSA-2464-fhr4-w9xw (critical: unauthenticated RCE in image optimisation with SVG), GHSA-673q-mjm6-r5xr (critical: RCE in `use cache`), GHSA-cjq9-62q9-8jv4 (high: SSRF in image optimisation) and GHSA-p3m5-59mp-jv5r (high: DoS). Found by `npm audit`. | Remote code execution or SSRF on the server, depending on the hosting path | Upgrade to `next@16.5.0`. It is a minor version bump and the build is clean. | ✅ |

### High

| ID | Area | Issue and evidence | Impact | Fix | Status |
|---|---|---|---|---|---|
| H1 | Security | **The game accepts any multiplayer server from its own URL.**<br>• `public/rc-crawler/src/net/config.js` takes any `?mp=wss://…`.<br>• `ui.js` `toast()` writes server `notice` text, player names and room codes with `innerHTML`.<br>• `mpUI.js` writes session IDs into attributes unescaped.<br>• The game shares an origin with `/studio`, the iframe is not sandboxed, and there is no CSP. | A crafted link to `/rc-crawler/index.html?mp=wss://attacker&join=CODE` runs script on www.radhev.in. That could reach the Studio's sign-in once Sanity is connected. The same link also leaks the visitor's IP and could route their microphone to the attacker's LiveKit server. | `?mp` is honoured only when the portfolio itself frames the game on the same origin, or on localhost. `toast()` writes text only. Session IDs are escaped and server counts are coerced to numbers. | ✅ |
| H2 | Backend | **The multiplayer server can be crashed.** `RcRoom.onVoiceAudio` called `bytes.subarray` on whatever a client sent. Colyseus 0.16 only catches handler errors when the room defines `onUncaughtException`. | One crafted message takes down the single Render instance and every room on it | A `Uint8Array` guard, plus `onUncaughtException` logging so no handler can crash the process. 15/15 server tests pass. | ✅ |
| H3 | Security | **The image optimiser trusts every Sanity project.** `images.remotePatterns` allowed all of `cdn.sanity.io`, so anyone's Sanity project could be pushed through this site's optimiser. Combined with C1 this was the RCE path; on its own it allows bandwidth abuse. | — | Restricted to `/images/<your project id>/**`. | ✅ |
| H4 | API / CMS | **Sanity is not connected in production.**<br>• `/studio` publicly says "Sanity isn't connected yet" and names the env vars.<br>• `/blog` is live, says "Nothing published yet", and is linked from the menu.<br>• The whole CMS layer (Studio, webhook, blog) is idle. | — | Hide "Writing" until a post exists. Make `/blog` `noindex` and keep it out of the sitemap while empty. Disallow `/studio` and `/api/` in robots.txt. **Connecting Sanity needs your account: see the integration plan.** | 🟡 |
| H5 | Functionality | **Footer navigation is dead off the homepage.** Its buttons called `scrollTo("about")`, which finds no element on `/blog`, `/work/*` or the 404, so nothing happens. Reproduced on the live site. | — | Real `<Link href="/#section">` everywhere, with smooth scrolling kept on the homepage, through a shared `useSectionNav` hook. | ✅ |
| H6 | Functionality | **The phone menu stays open after navigating.** Choosing a section from the menu on `/blog` or a case study navigates home, but the full-screen menu stays open and scrolling stays locked. Reproduced live. | — | The menu closes and scrolling restarts on every page, not only the homepage. | ✅ |
| H7 | Perf / SEO / A11y | **Every page is server-rendered invisible.** `template.tsx` wraps each page at `opacity:0`, and 24 homepage elements are hidden until hydration. The case-study page's own comment says it is meant to "paint at once". | Blank page without JavaScript or before hydration; slower LCP | The page fade is now a CSS animation, identical in look, with no JavaScript needed. A `<noscript>` rule reveals the in-page animations. | ✅ |
| H8 | Performance | **The glass cursor never rests.**<br>• It redraws a full-viewport WebGL canvas every frame, forever, because default `spin=0.3` keeps the loop busy even though the lens shape never spins.<br>• Every click turns it into a different shape (blob, cube, torus…), compiling shaders that are never freed.<br>• It allocates about 47 MB for an empty text texture. | Battery, fan and GPU use on every desktop visit | `spin={0}` and `morphOnClick={false}`, which look identical for a lens, and a 1×1 texture when there's no text. **Still running:** the `idle` drift keeps the loop busy. That is visible, so it is your call (see D1). | 🟡 |
| H9 | Performance | **The animation library ships twice.** `framer-motion@13` is used everywhere; `motion@14`, with its own nested `framer-motion@14`, was used only by the footer's SlingButton. Two runtimes shipped, and the site's reduced-motion setting didn't reach SlingButton. | — | SlingButton imports `framer-motion`, and `motion` is removed from dependencies. Initial JS: **home 376 → 322 KB, case study 315 → 259 KB, blog 313 → 259 KB** (gzip). Part of that may come from the Next upgrade. | ✅ |
| H10 | Security | **The multiplayer server has a reachable DoS.** `ws` 8.22 (GHSA-37g9-w4hg-h9qr, memory exhaustion) on a public WebSocket, plus `body-parser`. | — | Lockfile updated to `ws` 8.23.1 and `body-parser` 2.4.0, non-breaking; tests pass. `nanoid` through Colyseus needs the 0.18 major (low practical risk). | 🟡 |
| H11 | Accessibility | **The CTA focus ring is nearly invisible.** It was drawn in `#262626` on black, about 1.4:1. Unlayered CSS overrode the global white focus style. Applies to all four CTAs. | Keyboard users can't see where they are | Draws in the button's text colour (white). | ✅ |

### Medium

| ID | Area | Issue | Fix | Status |
|---|---|---|---|---|
| M1 | Security | No `X-Content-Type-Options`, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy` or `Permissions-Policy`. HSTS only. | Added in `next.config.ts`; microphone, fullscreen and gamepad are kept for the game. A **full CSP** is still recommended (R3). | 🟡 |
| M2 | API | Contact API gaps:<br>• A bot that omitted `startedAt` skipped the timing check entirely.<br>• The rate-limit map never forgot IPs.<br>• No origin check.<br>• Control characters allowed in the subject.<br>• The form had no `method`, so a submit before the script loaded did a GET with name, email and message in the URL. | Require `startedAt`, prune the map, same-site check, one-line name, `method="post"`. **Remaining:** the limiter is per server instance (R4); production email delivery is unverified (I3). | 🟡 |
| M3 | UX | Homepage menu and footer clicks land sections 67px below the header, leaving a black band. Lenis 1.3 already applies `scroll-margin-top`, and the code subtracted the header height again. Reproduced live. Cross-page arrivals also landed 10px off during the page fade. | One `sectionTop()` measure from layout. All 5 paths verified at exactly 67px. | ✅ |
| M4 | CMS | Parts of the page ignored CMS content:<br>• JSON-LD (`homeJsonLd`), header and footer email used the built-in content.<br>• "Let's Talk" hardcoded the phone number. | All read `getContent()`. The share image stays build-time (static by design). | ✅ |
| M5 | CMS | Fragile with Studio content:<br>• A project without a cover rendered `<Image src="">`, which throws.<br>• One without a Behance link linked to the current page.<br>• Empty case-study parts showed headings with nothing under them. | Guards for each. | ✅ |
| M6 | UX | No styled 404: "Skip to content" had no target and there was no way back. | `app/(site)/not-found.tsx` in the site's style, checked by an independent reviewer. **Remaining:** URLs that match no route at all (e.g. `/about`) still get Next's bare page (R6). | 🟡 |
| M7 | A11y | The phone's full-screen menu had no focus trap and no modal semantics; Tab walked into the hidden page. | `role="dialog"`, `aria-modal`, and Tab cycles inside the menu. Verified. | ✅ |
| M8 | Backend | Multiplayer abuse and persistence:<br>• Leaderboards can be faked (the host sends both the challenge name and the gates).<br>• "Private" rooms are joinable without the code (no `setPrivate`).<br>• No per-IP or room caps.<br>• An empty `ALLOWED_ORIGINS` allows all.<br>• Leaderboards never persist on Render: the container user can't write `data/`, the free plan has no disk, there's no flush on SIGTERM, and writes aren't atomic. | See R7. | ⬜ |
| M9 | Dependencies | 25 remaining `npm audit` findings (14 high), all in **build-time tooling**: Sanity's CLI (`tar`, `ws`, `js-yaml`, `minimatch`) and `vgpu`'s bundled MCP server SDK. None ship to visitors. | Sanity's patch upgrade to 6.27.0 is done. Watch for upstream releases; don't `audit fix --force` (it downgrades Sanity). | 🟡 |
| M10 | Performance | The cover ripple keeps rendering with no ripples, and hovering re-downloads the original 150–900 KB JPEG. | R8 | ⬜ |
| M11 | A11y / Perf | StarBorder animates every CTA continuously, with no pause (WCAG 2.2.2, about 130 strokes per frame per button). | Design decision: see D2. | ⬜ |
| M12 | Performance | Layout thrash:<br>• ToolStrip read and wrote positions alternately on every pointer move.<br>• Magnet re-measures all 26 magnets on each tooltip state change (~520 reads). | ToolStrip now batches reads then writes. Magnet: R9. | 🟡 |
| M13 | A11y | The star-field canvas is focusable but had `outline-none` and no role. | Focus ring and `role="img"` added. It still re-renders a frozen image under reduced motion (R10). | 🟡 |
| M14 | Performance | The multiplayer server cold-starts in **17.5 s** (Render free plan), so the first player waits. | Paid instance, or a keep-warm ping during visiting hours. | ⬜ |

### Low

| ID | Area | Issue | Status |
|---|---|---|---|
| L1 | Code quality | Dead code, each removal verified by search, type check and build:<br>• `Animations/Button` and `Magnetic` (only `Arrow` was used; it now has its own server-safe file)<br>• `NumberedList`, `getProject`, `useDeviceTier`, `useScrollRange`, `stagger`, Navigation's `linkClass`<br>• `site.whatsapp`, `available`, `availabilityLabel`<br>• About 20 CSS utilities, tokens and keyframes left from earlier designs (illustration palettes, inverted section, old cursor, case-study type scale) | ✅ |
| L2 | Architecture | Duplication:<br>• CTA pill props copied 3× → `Section/cta.ts`<br>• Social link lookup 2× → `socialHref`<br>• Underline link class 2× → `linkClass`<br>• Section-nav logic 2× → `useSectionNav` | ✅ |
| L3 | Docs | The README described deleted components, other fonts and "no WebGL". Rewritten. Its vehicle-bodies table still lists `cruiser.glb`, which isn't in the repo, and omits `willys.glb`; licences are needed to fix that (R13). | 🟡 |
| L4 | A11y | Contact error region had `role="alert"` and `aria-live="polite"` together. | ✅ |
| L5 | A11y | Tap targets below 44px: logo 20×22, inline text links 26px tall, garage button 36×32. They meet the WCAG 2.2 AA 24px minimum (the logo via its spacing exception). | ⬜ |
| L6 | A11y | The tool strip adds 10 tab stops to non-interactive logos; the marquee pauses only on hover and focus. | ⬜ |
| L7 | Code quality | Lenis isn't synced with GSAP ScrollTrigger; ScrollReveal and ScrollFloat rebuild their triggers right after mount. | ⬜ |
| L8 | Code quality | FluidGlass: no `loseContext()` on unmount, and an unneeded class observer. DitherVeil: reduced motion is partial and there's no context-loss handler. | ⬜ |
| L9 | A11y | SlingButton swallows one Enter after a cancelled drag; its screen-reader hint says "Press Enter to send" on a back-to-top control. | ⬜ |
| L10 | Game | Reconnect race; no `pagehide` leave (others see "reconnecting…" for 30 s); per-frame allocations; unminified three.js (1.27 MB); `willys.glb` is 8.6 MB. | ⬜ |
| L11 | Code quality | `data-cursor` attributes in Garage that nothing reads any more. | ⬜ |
| L12 | Environment | The `design-drift` plugin's PostToolUse hook fails because its path contains spaces and isn't quoted. This is your Claude setup, not the repo. | ⬜ |

---

## API integration: status and plan

| Integration | Status | Evidence | What to do |
|---|---|---|---|
| **Sanity CMS** (`lib/cms.ts`, `/studio`, schemas) | ❌ **Not connected.** The code is complete and falls back to `lib/content.ts`. | `/studio` shows "Sanity isn't connected yet"; `/blog` is empty | Follow `SANITY.md` 1–5: create the project, add CORS for `https://www.radhev.in` and localhost, set `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` in Vercel, run `npm run sanity:seed` and import, then **redeploy**. The image allowlist reads the project ID at build time, so set it before the deploy. Afterwards check: sign in at `/studio`; edit the hero greeting; see it on the homepage within an hour (or instantly with the webhook). |
| **Publish webhook** (`/api/revalidate`) | ⏸ Idle until Sanity is connected | Route verified: refuses without a valid signature | Set `SANITY_REVALIDATE_SECRET` in Vercel and create the webhook (`SANITY.md`, "Instant updates"). Test by publishing a change, then reloading. |
| **Contact form → Resend** (`/api/contact`) | ❓ **Unverified.** Validation, origin and bot paths tested; real delivery not tested, because that sends an email | Bad input is rejected, cross-site posts refused, bot-style posts dropped | Confirm `RESEND_API_KEY` is set in Vercel. Verify `radhev.in` in Resend and set `CONTACT_FROM_EMAIL`; until then Resend's test sender can only deliver to the account's own address. Then send one real message from the live form. |
| **Vercel Analytics + Speed Insights** | ✅ Working | Live page sends `/view` and `/vitals` beacons | — |
| **RC multiplayer** (Render + LiveKit) | ✅ Configured and up | Live bundle has `wss://rc-crawler-multiplayer.onrender.com`; `/health` → `{"ok":true,"voice":true}` | Cold start is 17.5 s (M14). Make sure `ALLOWED_ORIGINS` is set on Render (M8). |
| **Hardcoded data** | — | Phone (fixed); profile links, tools, approach and section labels are deliberately code-only | Optional: add `socials` to the `siteSettings` schema if you want to edit profile links in the Studio. |
| **Unused endpoints / broken calls** | None found | Every route is reachable and handles its errors | — |

---

## Recommendations not yet applied (roadmap)

| # | What | Why |
|---|---|---|
| R1 | Connect Sanity and verify Resend (integration plan above) | The site's dynamic half is idle |
| R2 | Decide the glass cursor's `idle` drift and the StarBorder loop (D1, D2) | The biggest remaining battery and GPU cost |
| R3 | Add a full Content-Security-Policy, first as `Report-Only`, allowing Vercel Analytics, Sanity, and inline JSON-LD (via nonce or hash) | Would contain any future XSS like H1 |
| R4 | Rate-limit `/api/contact` with Vercel Firewall rules or Upstash Redis | The in-memory limit resets per instance |
| R5 | Consider serving the game from its own subdomain, or sandboxing the iframe | Isolates the game from the site's origin and the Studio |
| R6 | Handle URLs that match no route (`/about`) with `global-not-found` (experimental in Next 16) or a catch-all | Today they get a bare page with no header |
| R7 | Multiplayer hardening:<br>• `setPrivate(true)` for coded rooms<br>• Server-side course definitions for leaderboards<br>• Per-IP connection caps in `onAuth`<br>• Refuse an empty `ALLOWED_ORIGINS` in production<br>• `chown` `data/` in the Dockerfile plus a disk or external store, flush on SIGTERM, atomic writes<br>• Colyseus 0.18 for the `nanoid` advisory | M8, H10 |
| R8 | Cover ripple: stop the loop when no waves are live, and load a ~1200 px texture | M10 |
| R9 | Magnet: drop the effect that re-measures every magnet on render, and pause magnets off-screen | M12 |
| R10 | Star field: render once under reduced motion | M13 |
| R11 | ~~Extract the page grid string into a shared piece~~ **Done** in the structure refinement: the `frame` and `rail` utilities | — |
| R12 | "Let's Talk" is a `tel:` link, which does nothing on most desktops. Consider `#contact` on desktop. | UX |
| R13 | Fix the README vehicle-bodies table (`willys.glb` and its licence; remove `cruiser.glb`) | Docs |
| R14 | Compress `willys.glb` with meshopt like the other models, and use the minified three.js build | Game download size |

### Decisions that are yours

- **D1.** The glass cursor drifts gently while the mouse is still. Keeping it keeps the GPU loop running at full frame rate. Turning it off (`idle={false}`) lets the cursor rest at zero cost.
- **D2.** Every CTA's star runs continuously. Animating only on hover or focus would save CPU and satisfy WCAG 2.2.2.

## Structure refinement

A second pass reorganised the code under one rule: **nothing visitors see may change**.

### What changed

| Area | Before | After |
|---|---|---|
| Header height | `67px` hard-coded 11 times in 8 files | One token, `--spacing-header`: `h-header`, `top-header`, `scroll-mt-header`, `pt-page-top` |
| Page frame | `gutter mx-auto max-w-[1920px]` written 12 times | The `frame` utility |
| Two-column layout | `grid grid-cols-1 gap-x-5 lg:grid-cols-[28.5%_1fr]` written 10 times | The `rail` utility |
| Headline type | Size, leading, tracking and colour written 8 times | The `headline` utility, beside the existing `label` |
| Type sizes | `text-[length:var(--text-ui)]` and kin, 50 times | The theme utilities `text-ui`, `text-h1`, `text-chip` |
| Repeated markup | The lead paragraph hand-written 5 times; the back link twice; date formatting twice | `Lead` used throughout; `BackLink`; `lib/format.ts` |
| Folders | `Sections/` held unrelated sections; single-use files sat in `Chrome/` and `Sections/`; 9 adapted third-party effects mixed with site components | `About/`, `Approach/`, `FloatBand/`; `Logo` and `Portrait` beside their only users; `components/effects/` for the third-party code, with site code (`Section/cta.ts`) kept outside it |
| Project content | Each project's description and overview written twice; a second table always overwrote the first, so 18 strings never showed | Each project written once (`lib/content.ts` 667 → 623 lines) |
| Dead fields | `visual` and `palette` on every project, mapped from Sanity and offered in the Studio as a "Look" tab, rendered nowhere | Removed from the content, the CMS mapping, the Sanity schema and the seed script |
| Small fixes | Experience opened and closed by company name, so two roles at one company would move together; 4 unused `data-cursor` attributes | Keyed by company and start date; attributes removed |

### How "no visible change" was proved

- **Computed styles.** Before any edit, every element's computed style (65 properties) was recorded on 4 pages (home, a case study, the blog, the 404) at 1440px and 375px: 1,966 elements. After the refactor, all 8 snapshots matched exactly. The same check run twice on unchanged code first showed zero noise.
- **Content.** The exported content was serialised before and after the merge. It was identical in value, apart from the two removed fields.
- **Builds and tests.** Clean production build with every page still static, `tsc` clean, 88 game tests and 15 server tests passing, and the Sanity seed script still running.
- **Independent review.** A separate reviewer checked that every import in 83 files resolves and that no hand-written copies of the new pieces remain. Its doc and comment findings are applied.

**Changed on purpose, not visible:** two `max-width` values that never took effect (the blog's empty-state line, Contact's paragraph wrapper). They were changed after the snapshot check and are its only exceptions.

---

## Verification

| Check | Result |
|---|---|
| `tsc --noEmit` | ✅ 0 errors |
| `next build` (Next 16.5.0) | ✅ All 16 routes; every page still static/SSG |
| Game tests (`npm run test:game`) | ✅ 88/88 |
| Multiplayer tests (`npm test`) | ✅ 15/15 |
| Footer from `/blog` → Selected Work | ✅ Navigates and lands at the section (was dead) |
| Phone menu from `/blog` → section | ✅ Menu closes and scroll unlocks (stayed open and locked on live) |
| Section landing, 5 paths (home menu, home footer, case study back-link, blog menu, direct `/#approach`) | ✅ All exactly 67px (live: 134px on homepage clicks) |
| Phone menu focus | ✅ Tab cycles inside; `role="dialog"`, `aria-modal` |
| Response headers | ✅ All 5 present |
| Served HTML | ✅ No page-level `opacity:0`; no-JS fallback present; `/blog` noindex while empty; robots and sitemap updated |
| Contact API | ✅ Cross-site → 403; missing `startedAt` → dropped; bad email → 400 (no email sent in any test) |
| Back-to-top on `framer-motion@13` | ✅ Scrolls to 0 |
| Computed styles of CTAs, footer links, project links vs live | ✅ Identical, except footer items are links (pointer cursor) |
| 404 page | ✅ Checked by an independent reviewer (calibrated with a planted difference). Its spacing findings are applied. |

**Not verified:**
- **Visual screenshots:** the browser pane was hidden, which pauses script animations, so styles were compared programmatically instead.
- Real email delivery.
- Anything that needs Sanity connected.
- The game's multiplayer flow end to end.
- The `?mp` restriction on a non-localhost host (the logic is covered by reading the code; there's no unit test for it).
