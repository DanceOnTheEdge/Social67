# Google Ads for social67.com on Dance On The Edge's Ad Grant (Slice S3.4)

Decision 0008. Do these after the S3.3 PR is merged (the site must already say it's a
nonprofit program and where the $12 goes). Each step says who does it; Claude does nothing in
Google without the owner's yes to that step.

## 1. Add social67.com to the grant (owner, by hand)

Google for Nonprofits → Google Ad Grants → **additional website domain(s) request form**. Ask
for `social67.com`. Google takes 3–5 business days. Wait for the approval before any ad points
at the site.

## 2. Link Google Ads to Google Analytics (Claude, with a yes)

Google Analytics property **Social 67** (`569460045`) → link to Dance On The Edge's Google Ads
account. Claude can do this with the Google Analytics Admin API (`googleAdsLinks`) once it has
the Google Ads customer ID; then accept the link in Google Ads if asked. Leave **ad
personalization off** (decision 0008: no remarketing).

## 3. Import the conversion (Claude with Google Ads access, or owner)

Google Ads → **Goals → Conversions → New → Import → Google Analytics 4**, property Social 67:

- `rsvp_click`: count **One**, **Primary**. Pick the category Google offers that fits a
  click to buy a ticket (check Google's current list at the time; never one that marks it as
  a purchase, since the sale happens on Eventbrite).
- `directions_click`, `paso_unido_click`: **Secondary**.
- Nothing else. Page views and time on site never count.

## 4. Build the campaign (with the owner's approval of every ad)

- Campaign **Social 67**, Search, bidding **Maximize conversions**, location **Sacramento
  area** (people in it, not "interested in").
- At least **2 ad groups**, for example "salsa and bachata night" and "Wednesday dancing".
  Phrases, never single words: "salsa dancing sacramento", "bachata social sacramento",
  "latin dance night midtown". Add the brand keyword **social 67**.
- At least **2 sitelinks**: The night (`https://social67.com/#night`) and Where your $12 goes
  (`https://social67.com/#fees`).
- Ad text uses only confirmed facts (CLAUDE.md "Current facts"). Never "#1".

## Every month (owner)

- Account click-through rate at least **5%** (the whole account, Paso Unido included). Pause
  keywords at 4% or below and any keyword with Quality Score 1 or 2.
- At least **1 conversion** in the month.
- Answer Google's program survey when it arrives.
