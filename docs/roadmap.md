# Social 67 roadmap

Approved by the owner, December 12, 2026. One small PR per step; the owner merges each one.

| Slice    | What                                                                                                                                                                                                  | Needs from the owner                                                                                               |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **S0**   | social67.com live on GitHub Pages with HTTPS; Paso Unido links back on; these docs                                                                                                                    | Merges                                                                                                             |
| **S1.1** | Move to **Vercel + Next.js** with the same look; CI with accessibility tests; Vercel preview links (decision 0002)                                                                                    | Merges                                                                                                             |
| **S1.2** | Search basics: sitemap, robots, favicon, Open Graph image, structured data                                                                                                                            | Merges                                                                                                             |
| **S1.3** | Switch DNS from GitHub Pages to Vercel, then retire the GitHub Pages copy                                                                                                                             | Yes to the DNS change; Google Search Console; check the Google Business Profile shows the Press Club               |
| **S2**   | **Monthly calendar** on the site from a Google Sheet (one row per Wednesday: date, on/off, theme, DJ, note); "next Wednesday" in the hero; falls back to "every Wednesday" if the Sheet can't be read | Create and publish the Sheet (guide in the PR)                                                                     |
| **S3.1** | **Privacy Policy v1** (the site as it is today, no trackers) at /privacy, with a footer link (decision 0006)                                                                                          | Approve the wording                                                                                                |
| **S3.2** | Google Analytics and the Meta Pixel (RSVP, directions and Paso Unido clicks as key events) with Privacy Policy v2 and a "Your privacy choices" page                                                   | Create the GA4 property and Meta Pixel; send the two IDs; approve v2                                               |
| **S3.3** | Google Ad Grants readiness: check the grant's rules for paid events (decision 0008); the site says it's a Dance On The Edge program and where the $12 goes                                            | Confirm the nonprofit facts and approve the wording                                                                |
| **S3.4** | Google Ads for social67.com on the grant: domain request, Analytics link, `rsvp_click` conversion, a Social 67 campaign (`docs/runbooks/ad-grants.md`)                                                | Google Ads access (a new chat); a yes to each step and every ad                                                    |
| **S4**   | **Monthly calendar email**: sign-up form with consent; subscribers in a Resend segment; a draft built from the Sheet that the owner reviews and sends                                                 | Approve the sign-up wording; yes to the Resend DNS records (on a `send.` subdomain, so Google email is unaffected) |

S4 is split in two: **S4.1** the sign-up form, Privacy Policy v3 and Resend; **S4.2** the
draft of next month's email on the 25th. Both done December 2026.

**Later, not planned yet:** buying a night pass on social67.com; a push to follow Social 67 on
Instagram and Facebook (both owner wishes, December 13, 2026); more socials (Friday, Sunday, Saturday) once approved; shared code
across Dance On The Edge sites once a third site exists.
