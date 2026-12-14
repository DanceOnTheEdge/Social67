# 0010 · The Dance On The Edge newsletter sign-up

**Status:** requested by the owner on December 14, 2026. The wording (the form's consent
line, its messages and the welcome email) is approved when the owner merges the PR.

## Decisions

- **Where it lives (owner, Dec 14, 2026).** danceontheedge.com is still on Squarespace, so
  the sign-up form is a Squarespace code block (`docs/newsletter/squarespace-snippet.html`)
  that posts to **`https://social67.com/api/newsletter`** on this site. It reuses decision
  0009's Resend client and email-domain check. When the new Dance On The Edge site is built
  (its roadmap step D5), the endpoint moves there and this one is retired.
- **The form.** Email (required), first name (optional), no phone. Four topic checkboxes plus
  "Select all"; at least one must be ticked. Joining is the opt-in (no confirmation email),
  as in 0009. Each contact records the consent version (`NEWSLETTER_CONSENT_VERSION` in
  `src/content/newsletter.ts`) and `dote_source=danceontheedge.com`.
- **Where the list lives.** Resend segment **"Dance On The Edge newsletter"**. Contacts opt in
  to the topics they tick, and only those: topics they leave unticked are not changed. The
  topics are Free events & Latin Dance Market, Salsa & bachata classes, Social 67 nights
  (the existing "Social 67 monthly calendar" topic) and Volunteer & vendor opportunities.
- **One segment for every list (owner, Dec 14, 2026).** This replaces 0009's "Social 67
  calendar" segment. The social67.com calendar sign-up and the monthly calendar draft use the
  "Dance On The Edge newsletter" segment too (`RESEND_SEGMENT_ID` holds its ID). Topics, not
  segments, decide who gets what: all four topics default to opted out, so a broadcast
  labelled with a topic reaches only the people who opted in to it. Ticking "Social 67 nights"
  is therefore all it takes to get the monthly calendar email. **Every broadcast to this
  segment must carry a topic**; one without a topic would reach everyone in it, including
  people who only asked for the Social 67 calendar. The old "Social 67 calendar" segment is
  retired once its contacts are moved and the live site uses the new ID.
- **Who may call it.** CORS allows only `https://www.danceontheedge.com` (previews and local
  runs also allow localhost). The endpoint refuses sign-ups from any other origin.
- **Bots and floods.** A hidden honeypot field (bots that fill it get a fake "ok"), five tries
  per visitor per ten minutes (in the function's memory), and a Vercel Firewall rate limit
  on the path (`docs/runbooks/newsletter.md`). Vercel BotID can't run on a Squarespace page.
  Visitor IPs are hashed, never stored or logged; no personal data is logged.
- **Welcome email.** From **Dance On The Edge <info@danceontheedge.com>**, replies to
  info@danceontheedge.com (danceontheedge.com is verified in Resend). It lists the ticked
  topics. At most one per address per day (Resend idempotency key), so the form can't flood
  someone's inbox. If it fails, the sign-up still counts.
- **Only the live site writes to Resend**, as in 0009: previews, local runs and tests change
  nothing. It uses the existing `RESEND_API_KEY` (Production only); the segment and topic IDs
  are in the code because they aren't secrets.

## Open for the owner

- **Privacy Policy.** The form links to danceontheedge.com's current `/privacy-policy`
  (Squarespace). Check it covers the newsletter and Resend before the form goes up.
- **Postal address.** Every marketing email needs one (CAN-SPAM). Dance On The Edge
  newsletters will need an address the owner chooses; none is published today.
