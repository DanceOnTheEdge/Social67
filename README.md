# Social 67 website

One page for [social67.com](https://social67.com): salsa and bachata every Wednesday in
Sacramento.

Next.js in `src/app/`, deployed by Vercel from `main` (decision 0004). Every pull request gets
a Vercel preview link.

## Working on the Next.js site

```sh
nvm use          # Node 26
npm install
npm run dev      # http://localhost:3000
npm run test:e2e # end-to-end and accessibility tests (builds first)
```

## Facts on the page

Confirmed by the owner on December 12, 2026. Change them only when the owner confirms a change.

- Every Wednesday: lesson 7:30 PM, social 8:30–11:30 PM
- $12, lesson included; no waiver
- The Press Club in Midtown, 1119 21st St, Sacramento, CA 95811
- Paso Unido students get in free every Wednesday from their first lesson to their last
  (the same rule as on pasounido.com)
- Contact: info@social67.com
- Links: Eventbrite, Instagram and Facebook (socialsix7), TikTok (@social67_), YouTube (@social67)

## Editing the calendar

The "Coming up" calendar and the hero's "Next social" line come from the Google Sheet
**Social 67 — Wednesday calendar** (decision 0005). One row per Wednesday:

| Column | What to put                                              |
| ------ | -------------------------------------------------------- |
| Date   | The Wednesday, e.g. 2027-01-06                           |
| Status | `on` or `off` (`off` = no social that night)             |
| Theme  | Optional, e.g. a theme night's name                      |
| DJ     | Optional; "DJ" is added in front if you leave it out     |
| Note   | Optional; on a night off, say why (e.g. "Holiday break") |

- A Wednesday with no row is shown as a regular night. Add rows as far ahead as you like.
- Changes show on social67.com within about 15 minutes.
- If the Sheet can't be read, the site simply says "every Wednesday" as before.
- The site reads the published CSV link stored in Vercel as `CALENDAR_CSV_URL`. If you ever
  make a new Sheet, publish it (File → Share → Publish to web → the tab → CSV) and update that
  variable.

## Rules

- Real photos and videos of our own community only (the hero video is the Social 67 video on
  Cloudinary). Never stock or AI-generated people.
- Respect `prefers-reduced-motion` (the video doesn't autoplay then) and keep the page usable
  at 360px wide and by keyboard.
- No analytics or trackers without the owner's OK (a privacy policy would be needed first).

## Domain

`social67.com` is registered at Porkbun. Its DNS has two `A` records for the bare domain
(216.150.1.1 and 216.150.16.1) and `www` → `be1e3d01f2eb3685.vercel-dns-016.com`, all pointing
at Vercel; `www` redirects to social67.com. Leave the email records (Google: MX, SPF, DKIM) and
the Google verification records alone. The old address, social67sac.com, is no longer ours:
never link to it.

## Measurement

Google Analytics and the Meta Pixel run on social67.com only (decision 0007). Setup steps:
[docs/runbooks/analytics.md](docs/runbooks/analytics.md). Visitors can turn measurement off at
/privacy-choices.
