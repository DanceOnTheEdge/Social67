# Social 67 roadmap

Approved by the owner, December 12, 2026. One small PR per step; the owner merges each one.

| Slice | What | Needs from the owner |
| --- | --- | --- |
| **S0** | social67.com live on GitHub Pages with HTTPS; Paso Unido links back on; these docs | Merges |
| **S1** | Move to **Vercel + Next.js** (same look); search basics: sitemap, robots, canonical, Open Graph image, favicon, structured data; CI with accessibility tests; switch DNS from GitHub Pages to Vercel | OK to create the Vercel project; yes to the DNS change; Google Search Console; check the Google Business Profile shows the Press Club |
| **S2** | **Monthly calendar** on the site from a Google Sheet (one row per Wednesday: date, on/off, theme, DJ, note); "next Wednesday" in the hero; falls back to "every Wednesday" if the Sheet can't be read | Create and publish the Sheet (guide in the PR) |
| **S3** | **Privacy Policy v1**, then Google Analytics and the Meta Pixel (RSVP, directions and Paso Unido clicks as key events); Google Ad Grants setup for social67.com after checking the grant's rules for paid events | Approve the policy wording; ads accounts |
| **S4** | **Monthly calendar email**: sign-up form with consent; subscribers in a Resend audience; a draft built from the Sheet that the owner reviews and sends | Approve the sign-up wording; yes to the Resend DNS records (on a `send.` subdomain, so Google email is unaffected) |

**Later, not planned yet:** more socials (Friday, Sunday, Saturday) once approved; shared code
across Dance On The Edge sites once a third site exists.
