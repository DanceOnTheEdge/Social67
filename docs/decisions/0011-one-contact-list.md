# 0011 · One Resend segment for every list, and an editable Privacy Policy

**Status:** both decided by the owner on December 14, 2026. The Privacy Policy wording below
is approved when the owner merges the PR.

## One segment, topics decide

- **What changes.** This replaces the "Social 67 calendar" segment of decision 0009 and the
  second segment of decision 0010. The social67.com calendar sign-up, the monthly calendar
  draft and the Dance On The Edge newsletter sign-up all use one Resend segment,
  **"Dance On The Edge contacts"** (`e0471a79-b264-46b8-88a5-ef0754b4f65a`, renamed from
  "Dance On The Edge newsletter"; only staff see the name). Its ID is in the code,
  `src/content/email-contacts.ts`, so the switch happens exactly when this PR goes live; the
  `RESEND_SEGMENT_ID` setting is no longer used.
- **Topics decide who gets what.** All four topics default to opted out, so a broadcast
  labelled with a topic reaches only the contacts opted in to it. Ticking "Social 67 nights"
  on danceontheedge.com, or signing up on social67.com, opts in to "Social 67 monthly
  calendar", and that is what brings the monthly email.
- **Every broadcast to the segment must carry a topic.** One without a topic would go to
  everyone in it, including people who only asked for the Social 67 calendar.
- **Retiring the old segment.** After this PR is live: add anyone still only in "Social 67
  calendar" to the new segment, point the January draft at the new segment, delete
  `RESEND_SEGMENT_ID` from Vercel, then delete the old segment.
- **No new Squarespace snippet.** The snippet only sends the ticked topics; the segment is
  chosen on the server.

## The Privacy Policy is edited in place

- **What changes (owner).** This replaces decision 0006's rule that a published version is
  never edited. The current Privacy Policy is edited in place, with the owner's approval:
  change its `updated` date on the day of the change. Git history keeps every earlier
  wording. The archived versions (v1 and v2) stay online as published, and a test still
  checks they don't change.
- **This edit.** The calendar paragraph said "we don't add you to any other list". It now
  says the address is kept with Dance On The Edge's other email contacts, but people only get
  the emails they signed up for. The "Changes" section now says we update the page and its
  date. The date stays December 14, 2026 (the day of the change).
