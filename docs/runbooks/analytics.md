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
- Key events: `rsvp_click`, `directions_click`, `paso_unido_click`, `calendar_signup` (added
  December 14, 2026, decision 0009) (plus Google's default
  `purchase`, which this site never sends).

To check by hand: Admin → Property settings → the items above.

## Meta Pixel (done December 13, 2026)

Created through the `meta-ads` MCP connection (Meta's ads server) with the owner's approval:

- Pixel **Social 67**, ID **1486534059641067** (public: it appears in every page).
- Owned by the **Social 67** business (1645166312800498) and connected to its ad account
  **Social 67 Ads** (1604677144704508). Paso Unido's Pixels stay in the Paso Unido business.
- Automatic advanced matching: **off** (checked after creation).
- "Track events automatically without code": the site's code turns it off for this Pixel
  (`fbq("set", "autoConfig", false, …)` in `src/lib/measure/track.ts`). For a belt-and-braces
  setting, switch it off too in Events Manager → the Pixel → **Settings**.

To check by hand: business.facebook.com → Events Manager → **Social 67** → Settings. After the
first production deployment, **Test events** shows page views and the three click events.

## Vercel

Project `social67` → Settings → Environment Variables, **Production only**:

- `NEXT_PUBLIC_GA_MEASUREMENT_ID` = `G-RE8VPP0H0K` (added December 13, 2026)
- `NEXT_PUBLIC_META_PIXEL_ID` = `1486534059641067` (added December 13, 2026)

They take effect on the next production deployment (merging the PR does that).
