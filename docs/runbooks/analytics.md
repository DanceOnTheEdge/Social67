# Setting up Google Analytics and the Meta Pixel (Slice S3.2)

Decision 0007. Do these once; then the IDs go in Vercel (Production only).

## Google Analytics 4 (done December 13, 2026)

Created with the Admin API (an idempotent script run by Claude with the owner's approval):

- Property **Social 67** (`properties/569460045`), account 329867577, Los Angeles time, USD.
- Web stream **social67.com** → `https://social67.com`. Measurement ID **G-RE8VPP0H0K**
  (public: it appears in every page).
- Enhanced measurement: scrolls only. Outbound clicks, form interactions, site search, video,
  file downloads and browser-history page changes are off (the site reports its own page
  views and clicks).
- Data retention 14 months (event and user data); Google signals off.
- Key events: `rsvp_click`, `directions_click`, `paso_unido_click` (plus Google's default
  `purchase`, which this site never sends).

To check by hand: Admin → Property settings → the items above.

## Meta Pixel

Claude can create it through the `meta-ads` MCP connection (Meta's ads server, added to
Claude Code on December 13, 2026; it needs a new conversation after signing in). By hand:

1. business.facebook.com → **Events Manager → Connect data sources → Web**, in the same
   business as Paso Unido. Name **Social 67**, website `https://social67.com`.
2. Choose **Meta Pixel only** (set up manually; the site already has the code). Copy the
   **Pixel ID** (a long number).
3. In the Pixel's **Settings**: turn **off** "Automatic advanced matching" and "Track events
   automatically without code".

## Vercel

Project `social67` → Settings → Environment Variables, **Production only**:

- `NEXT_PUBLIC_GA_MEASUREMENT_ID` = the `G-` ID
- `NEXT_PUBLIC_META_PIXEL_ID` = the Pixel ID

They take effect on the next production deployment (merging the PR does that).
