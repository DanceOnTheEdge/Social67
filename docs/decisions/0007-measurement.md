# 0007 · How social67.com measures (Slice S3.2)

**Status:** follows decision 0006 (approved December 12, 2026). Approved when the owner
merges the S3.2 PR, which also publishes Privacy Policy v2.

## Decisions

- **Tools.** Google Analytics 4 (gtag.js, no Tag Manager) and the Meta Pixel, loaded only
  when their ID is set and measurement is allowed. IDs: `NEXT_PUBLIC_GA_MEASUREMENT_ID` and
  `NEXT_PUBLIC_META_PIXEL_ID`, in Vercel for **Production only**, so previews never measure.
- **Choice.** On by default; "Your privacy choices" (`/privacy-choices`, in the footer) turns
  it off with the cookie `s67_analytics=off` and clears the tools' cookies. Global Privacy
  Control always turns it off.
- **What is sent.** Page views, plus three clicks: `rsvp_click` (any Eventbrite link),
  `directions_click` (Google Maps) and `paso_unido_click` (pasounido.com). In Meta they are
  custom events `RSVPClick`, `DirectionsClick` and `PasoUnidoClick`: they are clicks, not
  leads or purchases. Addresses keep only campaign tags (utm\_\*, gclid, fbclid). Google
  signals and ad personalization are off. No names or emails, ever (there are no forms).
- **In Google Analytics** (property "Social 67", `G-RE8VPP0H0K`). The three clicks are key events; data retention is 14 months (as
  Privacy Policy v2 says).
- **In Meta** (Pixel "Social 67", `1486534059641067`). It lives in the **Social 67** business
  and is connected to the **Social 67 Ads** ad account, where Social 67's ads will run (the
  owner chose this over Paso Unido's business on December 13, 2026; the two sites' numbers
  stay separate either way). Automatic advanced matching is off; the site's code also turns
  off Meta's automatic event tracking (`autoConfig`).
