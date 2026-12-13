# Social 67 website

One page for [social67.com](https://social67.com): salsa and bachata every Wednesday in
Sacramento.

Right now social67.com is served by GitHub Pages from the plain `index.html` and `style.css`
in this folder. The same page, rebuilt in Next.js in `src/app/`, is deployed to Vercel for
previews; it takes over social67.com at the DNS switch (Slice S1.3, decision 0002).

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

## Rules

- Real photos and videos of our own community only (the hero video is the Social 67 video on
  Cloudinary). Never stock or AI-generated people.
- Respect `prefers-reduced-motion` (the video doesn't autoplay then) and keep the page usable
  at 360px wide and by keyboard.
- No analytics or trackers without the owner's OK (a privacy policy would be needed first).

## Domain

`social67.com` is registered at Porkbun. Its DNS has four `A` records for the bare domain
(185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and
`www` → `danceontheedge.github.io`. Leave the email records (Google: MX, SPF, DKIM) alone.
The old address, social67sac.com, is no longer ours: never link to it.
