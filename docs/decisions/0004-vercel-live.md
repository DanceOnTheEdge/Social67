# 0004 · social67.com moves to Vercel (Slice S1.3)

**Status:** the DNS change was approved by the owner on December 12, 2026; this file is
approved when the owner merges the S1.3 PR.

## Decisions

- **Hosting.** social67.com is served by the Vercel project `social67` (team DOTE) from
  `main`. `www.social67.com` redirects to social67.com (308), matching the canonical address.
- **DNS at Porkbun.** The four GitHub Pages `A` records became two Vercel `A` records
  (216.150.1.1, 216.150.16.1, Vercel's recommended values for this project), and `www` now
  points to `be1e3d01f2eb3685.vercel-dns-016.com`. The email records (Google MX, SPF, DKIM),
  the Google site-verification records and the old `_acme-challenge` records were not
  touched. Porkbun keeps a restore point of the zone as it was before the change.
- **Search.** `NEXT_PUBLIC_SITE_INDEXABLE=true` is set in Vercel for production only: the live
  site is indexable, with a sitemap; preview links stay `noindex`.
- **GitHub Pages retired.** The old `index.html`, `style.css`, root logo copy and `CNAME` are
  removed; GitHub Pages is turned off for the repository.
- **Owner's follow-ups.** Add social67.com to Google Search Console and submit
  `https://social67.com/sitemap.xml`; check the Google Business Profile shows The Press Club.
