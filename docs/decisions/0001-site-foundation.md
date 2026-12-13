# 0001 · social67.com foundation

**Status:** approved by the owner, December 12, 2026.

## Decisions

- **Domain.** The site lives at **social67.com** (Porkbun, owned by Dance On The Edge). The old
  domain, social67sac.com, lapsed and is registered to nobody: never link to it.
- **Purpose.** One lean page whose job is getting people to Wednesday nights, telling Paso
  Unido students they get in free, and pointing beginners to Paso Unido courses.
- **Facts.** Every Wednesday at The Press Club in Midtown (1119 21st St, Sacramento, CA 95811);
  lesson 7:30 PM, social 8:30–11:30 PM; $12 with the lesson; no waiver; info@social67.com.
  The owner confirmed the address by merging PR #1.
- **Removed from the 2025 site.** The placeholder WhatsApp link, the waiver, the newsletter and
  Meetup links, the Facebook feed embed, the broken flyer and the contact form that emailed the
  lapsed domain. No "#1" claim.
- **Hosting now.** GitHub Pages from `main` (PR #1), with DNS at Porkbun: four `A` records to
  GitHub Pages (185.199.108–111.153) and `www` → `danceontheedge.github.io`, added
  December 12, 2026. Email records untouched.
- **Next.** Move to Vercel + Next.js, the same setup as Paso Unido, so the calendar, newsletter
  and measurement can be built (see `docs/roadmap.md`).
- **Calendar source.** The owner will keep the monthly calendar in a Google Sheet.
- **Newsletter.** A monthly calendar email is wanted; it needs an approved privacy policy first.
