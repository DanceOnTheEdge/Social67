# 0005 · The monthly calendar (Slice S2)

**Status:** approved by the owner, December 12, 2026 (the answers below); the code is approved
when the owner merges the S2 PR.

## Decisions

- **Source.** The calendar comes only from the owner's Google Sheet "Social 67 — Wednesday
  calendar" (tab "Calendar"; columns Date, Status, Theme, DJ, Note; one row per Wednesday).
  The site never invents themes, DJs, dates or nights off.
- **How the site reads it.** The owner publishes the tab to the web as CSV (File → Share →
  Publish to web). Its link is `CALENDAR_CSV_URL` in Vercel (plain, not secret: everything in
  the Sheet is shown on the site). The site re-reads it at most every 15 minutes. Only
  `https://docs.google.com/spreadsheets/` links are accepted.
- **Rules.** Status `off` = no social that night (the Note says why). A Wednesday with no row
  or a blank Status is a regular night, because "every Wednesday" is a confirmed fact.
- **What the page shows.** The hero names the next social (with theme and DJ), or says the
  coming Wednesday is off. "Coming up" lists this month (from today) and next month.
- **Fallback.** If the Sheet can't be read (no link, Google down, wrong tab), the page looks as
  it did before S2: "every Wednesday", no calendar section.
- **Search.** Each coming night that is on and has a row in the Sheet becomes a dated
  `DanceEvent` (7:30 to 11:30 PM Pacific); without the Sheet, the weekly schedule as in
  decision 0003.
