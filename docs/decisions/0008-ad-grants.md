# 0008 · Google Ad Grants for social67.com (Slice S3.3)

**Status:** the plan was approved by the owner on December 13, 2026. The new site wording is
approved when the owner merges the S3.3 PR.

## What Google's rules say (read December 13, 2026)

Sources: Google Ad Grants help pages 117827 (account management), 1657899 (website policy),
9841491 (conversion tracking), 9314402 (compliance guide) and 7651240 (click-through rate).

- **A paid night is allowed.** Ticket sales are a "meaningful conversion". Commercial activity
  "shouldn't be the primary focus", and the site "must clearly disclose how those proceeds
  directly support your nonprofit programs".
- **The website.** The nonprofit owns the domain, and ads land on it directly: never
  forwarding to Eventbrite or social media. HTTPS everywhere, works on phones, "a significant
  amount of original content". Pages that are "mostly links to other websites" or have "very
  little text content" are named as problems. The mission information should include the
  nonprofit's registration number (EIN).
- **Adding a domain.** Dance On The Edge's grant was approved December 2, 2026 (owner).
  social67.com is added with Google for Nonprofits' additional-domain form, reviewed in 3–5
  business days, and only once the site already meets the website policy.
- **The account** (one account for every Dance On The Edge site, Paso Unido included): smart
  bidding (Maximize conversions); at least 1 conversion a month; 5% click-through rate for the
  **whole account** each month (two months below means a pause); at least 2 ad groups and 2
  sitelinks per campaign; no single-word keywords; keywords with Quality Score 1–2 paused; ads
  shown only in the local area. Clicks should not "nearly equate" conversions.

## Decisions

- **Who runs it.** The home page and footer say Social 67 is a program of Dance On The Edge, a
  501(c)(3) nonprofit, with its EIN (35-2862774). No address is published (owner). Search
  engines get the same in the structured data (`parentOrganization`).
- **Where the $12 goes.** A short "Where your $12 goes" section (`/#fees`): the $12 covers the
  night (venue, music, lesson) and what's left goes to Dance On The Edge's work. Wording is the
  owner's to confirm; no amounts.
- **Conversions (for S3.4).** `rsvp_click` (Eventbrite) is the only **primary** Google Ads
  conversion, counted **once** per ad click. `directions_click` and `paso_unido_click` stay key
  events in Google Analytics but are **secondary** in Google Ads. Page views never count.
- **No new tracking.** No remarketing lists; Google signals and ad personalization stay off;
  nothing is added to Eventbrite's pages. Privacy Policy v2 already covers using Google
  Analytics to see "which ads and links bring people", so no new version is needed. Counting
  real Eventbrite ticket sales would be a later decision and needs a new policy version.
- **Campaign shape (for S3.4).** Its own "Social 67" campaign in Dance On The Edge's account,
  Sacramento area only, at least 2 ad groups (for example a salsa and bachata night, and
  Wednesday dancing), the brand keyword "social 67", sitelinks to `/#night` and `/#fees`.
  Because click-through rate is counted for the whole account, a weak Social 67 campaign can
  pause Paso Unido's ads too: pause what underperforms quickly.
- **Google Ads setup is its own slice (S3.4)**, done later with Google Ads access and the
  owner's yes to each step. Steps: `docs/runbooks/ad-grants.md`.
