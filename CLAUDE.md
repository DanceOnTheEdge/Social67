# Social 67: working rules for AI assistants

Social 67 is Dance On The Edge's Wednesday salsa and bachata social in Sacramento. This repo
is its website, **social67.com**. The owner is not a programmer: explain changes, choices and
risks in plain English.

The site's job is lean and purpose-driven: **get people to Wednesday nights**, and point
beginners to Paso Unido courses. Ask the owner before adding sections or extra information.

## Authority (read before changing anything)

1. `docs/decisions/` — approved decisions; the highest number wins
2. `docs/roadmap.md` — the approved slices and their order
3. The owner's Google Drive records (the source of truth across assistants):
   - Paso Unido & Social 67 — Programs & Operations (Social 67 facts and operations):
     https://docs.google.com/document/d/1SDvl07VlSs7R1yFsCQD4FSPCGAo95KsUbitFnTNMosI/edit
   - DOTE — Digital Ecosystem & Technology Architecture:
     https://docs.google.com/document/d/1x06DhzJILI5oc3LlIooIJZvJh1DI7ebzi403adE-L1Q/edit
4. The sister repo `DanceOnTheEdge/PasoUnido` (its `CLAUDE.md`, decisions and runbooks) for
   shared conventions: tone, accessibility, analytics, email, Vercel.

Conflicts or gaps: stop and ask the owner. Never infer facts from chat history. When the owner
approves a new decision, add a new numbered file in `docs/decisions/`.

## Current facts (owner-confirmed December 12, 2026)

- Every Wednesday. Lesson 7:30 PM, social 8:30–11:30 PM. $12, lesson included. No waiver.
- The Press Club in Midtown, 1119 21st St, Sacramento, CA 95811.
- Paso Unido students get in free every Wednesday from the first to the last lesson of a course
  they're registered in, lesson included. (The rule lives in the PasoUnido repo,
  `src/lib/ecosystem/social67.ts`; its door list is in the Paso Unido staff area.)
- Contact: info@social67.com. Links: Eventbrite, Instagram and Facebook (socialsix7),
  TikTok (@social67_), YouTube (@social67).
- Never say "#1". Never link to **social67sac.com**: the old domain is registered to nobody.
- Social 67 is a program of Dance On The Edge, a 501(c)(3) nonprofit, EIN 35-2862774
  (owner-confirmed December 13, 2026). Don't publish an address for Dance On The Edge.

Change a fact only when the owner confirms it, and update this list and a decision file.

## Never, without explicit owner approval

- Invent dates, prices, themes, DJs, instructors, testimonials or achievements. Calendar
  content (dates, themes, DJs, nights off) comes only from the owner's Sheet (decision 0005).
- Publish customer-facing policy or consent text. The current Privacy Policy is edited in
  place (decision 0011): change its `updated` date; archived versions (v1, v2) stay as
  published.
- Add analytics, pixels or other trackers (they need an approved privacy policy first).
- Change DNS. social67.com is at Porkbun: show the exact records first, then change only after
  a yes. **Never touch the email records** (Google MX, SPF, DKIM, site verifications).
- Deploy to production, commit to `main`, or merge. One small feature per branch → checks →
  PR; the owner merges.
- Alter the logo files.

## Always

- Images of people are real photos and videos of our own community only. No stock or
  AI-generated people. The owner's media folder is `~/Documents/Social67` (outside this repo;
  it also contains an AI-generated image, `u3665617619_…png`: never use it).
- All motion respects `prefers-reduced-motion`. Pages work at 360px wide and by keyboard, and
  meet WCAG 2.2 AA.
- Secrets live only in hosting environment variables, never in this public repo. Never log
  personal data; no names or emails in analytics.
- Voice: fun, welcoming, professionally casual; well-placed humor, never reuse a joke.
- Links to Paso Unido are tagged
  `https://www.pasounido.com/classes?utm_source=social67&utm_medium=referral&utm_content=<where>`.

## Today's setup

Next.js in `src/app/` (Node 26: `nvm use`), deployed by Vercel (project `social67`, team DOTE)
from `main`. social67.com points at Vercel; `www` redirects to it (decision 0004).
`NEXT_PUBLIC_SITE_INDEXABLE=true` is set for production only, so previews stay out of search.

- **Calendar:** from the owner's Google Sheet via `CALENDAR_CSV_URL` (decision 0005).
- **Privacy Policy:** versions in `src/content/policies/` at `/privacy/<version>` (decision
  0006). The current one is edited in place, with a new date (decision 0011).
- **Measurement** (decision 0007): Google Analytics property "Social 67" (`569460045`,
  `G-RE8VPP0H0K`, account 329867577), managed with the GA4 Admin API (gcloud Application
  Default Credentials, quota project `dote-analytics`); the Meta Pixel "Social 67"
  (`1486534059641067`, in the Social 67 business with ad account Social 67 Ads) through the
  `meta-ads` MCP connection. IDs are Vercel **Production-only** variables
  (`NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_META_PIXEL_ID`). Visitors opt out at
  `/privacy-choices`; Global Privacy Control always wins. Steps: `docs/runbooks/analytics.md`.
- **Google Ad Grants** (decision 0008): social67.com says it's a nonprofit program and where
  the $12 goes (`/#fees`), as the grant requires. Google Ads setup is slice S3.4; steps in
  `docs/runbooks/ad-grants.md`.
- **Calendar email** (decision 0009): the home page sign-up adds people to Resend (segment
  "Dance On The Edge contacts", shared with every list since decision 0011; topic "Social 67
  monthly calendar", which is what brings the email) from the live site only, with Vercel
  BotID. On the 25th at 9 AM Pacific the Vercel schedule `calendar-draft` saves next month's
  email as a Resend **draft** (never sent automatically) and emails info@social67.com.
  `RESEND_API_KEY` and `RESEND_TOPIC_ID` are Production-only; the segment ID is in
  `src/content/email-contacts.ts`. Steps:
  `docs/runbooks/calendar-email.md`.

- **Dance On The Edge newsletter** (decision 0010): `POST /api/newsletter` takes sign-ups
  from a Squarespace code block on www.danceontheedge.com (CORS allows only that origin) into
  the Resend segment "Dance On The Edge contacts", with a welcome email from
  info@danceontheedge.com. It is the one segment for every list: **every broadcast to it must
  carry a topic**, or it reaches people who signed up for something else. Snippet: `docs/newsletter/squarespace-snippet.html`. Steps:
  `docs/runbooks/newsletter.md`.

Check a change locally with `npm run dev`, then open http://localhost:3000 (test at 360px and
desktop, keyboard and reduced motion). Before a PR: `npm run lint`, `npm run typecheck`,
`npm run format:check`, `npm run build` and `npm run test:e2e` (CI runs the same).
