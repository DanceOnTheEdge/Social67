# Runbook · Dance On The Edge newsletter sign-up (decision 0010)

## The pieces

- Endpoint: `POST https://social67.com/api/newsletter` (`src/app/api/newsletter/route.ts`).
  Use the bare `social67.com`: `www.social67.com` redirects, and browsers won't follow a
  redirect on this kind of request.
- Form: `docs/newsletter/squarespace-snippet.html`. Paste it whole into a Squarespace **Code**
  block on www.danceontheedge.com.
- Wording: `src/content/newsletter.ts` (messages and welcome email) and the snippet (labels,
  consent line, thank-you). Change `NEWSLETTER_CONSENT_VERSION` whenever the consent line
  changes.
- Resend: segment "Dance On The Edge contacts" (decision 0011), four topics, contact properties
  `dote_consent` and `dote_source` (created December 14, 2026). The Social 67 calendar
  sign-up shares the segment. **Always pick a topic when sending a broadcast to it**: without
  one, it goes to everyone in the segment, calendar-only sign-ups included.

## Firewall rate limit (after the PR is merged, with the owner's yes)

Vercel → project `social67` → Firewall → Configure → New rule:

- Name: `Newsletter sign-ups`
- If: Request Path **equals** `/api/newsletter` and Method **equals** `POST`
- Then: **Rate Limit**, fixed window, 60 seconds, 10 requests, key IP, action **Deny** (429)

## Live test (after merge)

1. On a page of www.danceontheedge.com (or the browser console there), send a sign-up with
   the test address `delivered@resend.dev` and one topic.
2. In Resend: the contact is in the "Dance On The Edge contacts" segment, opted in to that
   topic only, with `dote_consent` and `dote_source`; the welcome email shows as delivered.
3. Delete the test contact in Resend.

## Trouble

- "Something went wrong": Vercel → `social67` → Logs, filter `newsletter sign-up`. The
  logs carry only Resend's status code.
- The form says nothing at all: the page isn't on `https://www.danceontheedge.com` (CORS),
  or the snippet's ENDPOINT was changed.
