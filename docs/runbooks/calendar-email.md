# The monthly calendar email (Slice S4)

Decision 0009. People sign up on the home page ("Get the calendar by email"); they become
contacts in Resend, in the segment **Social 67 calendar** and opted in to the topic **Social 67
monthly calendar**. The monthly email goes to the segment; the topic is what unsubscribing
turns off.

## One-time setup (S4.1): done December 14, 2026

Done by Claude with the owner's yes. What exists:

1. **Resend → Domains → `social67.com`** (us-east-1), open and click tracking off, sending
   only.
2. **DNS at Porkbun** (added December 14, 2026). Google's MX, SPF, DKIM and verification
   records were not touched.

   | Type    | Name                | Value                                             |
   | ------- | ------------------- | ------------------------------------------------- |
   | TXT     | `resend._domainkey` | Resend's DKIM key (`p=MIGf…`, as Resend shows it) |
   | MX (10) | `send`              | `feedback-smtp.us-east-1.amazonses.com`           |
   | TXT     | `send`              | `v=spf1 include:amazonses.com ~all`               |
   | CNAME   | `rsend`             | `send.forge.rmta.net`                             |
   | TXT     | `_dmarc`            | `v=DMARC1; p=none; rua=mailto:info@social67.com`  |

   DMARC with `p=none` blocks nothing; it sends daily reports to info@social67.com (a Gmail
   filter can file them).

3. **Resend → Topics**: "Social 67 monthly calendar" (default opted out, so only people who
   sign up get it). **Audience → Segments**: "Dance On The Edge newsletter" (since
   December 14, 2026, decision 0010; it replaced the "Social 67 calendar" segment). A
   broadcast needs a segment; the topic decides who in it gets the email, so the calendar
   reaches only people opted in to "Social 67 monthly calendar". **Contacts → Properties**: `s67_consent` and `s67_source` (text).
4. **Resend → API Keys**: "Social 67 site", full access (it adds contacts and, in S4.2,
   saves drafts). Resend can't limit a key to one list, so it could also reach Paso Unido's
   contacts in the shared account; only this site's code uses it.
5. **Vercel → social67 → Environment Variables, Production only**: `RESEND_API_KEY`
   (sensitive), `RESEND_TOPIC_ID` (the topic's id) and `RESEND_SEGMENT_ID` (the segment's id, `e0471a79-b264-46b8-88a5-ef0754b4f65a`). If the key is ever lost or leaked:
   make a new key in Resend, replace `RESEND_API_KEY`, redeploy, then delete the old key.
6. **Google Analytics → Admin → Key events**: `calendar_signup` is a key event (added
   December 14, 2026, with the owner's yes; counted once per event).

Checked December 14, 2026: the owner signed up on social67.com and landed in the segment,
opted in to the topic, with `s67_consent` = `calendar-2026-12-14`. The January draft was made by
running the schedule once by hand; it was not sent.

## Checking it works (after the S4.1 merge)

Sign up on social67.com with your own address. In Resend → Contacts you should see it, in the
segment, opted in to the topic, with `s67_consent` set. Then delete that contact if you like.

## Who's on the list

Resend → Contacts, filtered to the segment "Dance On The Edge newsletter": the calendar list
is the contacts there opted in to the topic "Social 67 monthly calendar" (the segment also
holds Dance On The Edge newsletter sign-ups). To remove someone who asks: opt them out of the
topic, or delete the contact if they want off every list.

## The monthly draft (S4.2)

**What happens on the 25th.** At 9 AM Pacific, Vercel runs the schedule **calendar-draft**. It
reads the calendar Sheet (fresh, not the 15-minute copy the page uses) and builds next month's
email: every Wednesday, with the Sheet's theme, DJ and note, "No social" for nights off, and a
regular night for any Wednesday the Sheet doesn't list. It saves it in Resend as a **draft
broadcast** named `Social 67 calendar · YYYY-MM`, to the segment "Dance On The Edge newsletter",
labelled with the topic, so only people opted in to the topic get it. **Nothing is sent.** Then info@social67.com gets "Your <Month>
calendar email is ready to check".

**To send it:**

1. Open [Resend → Broadcasts](https://resend.com/broadcasts) and choose
   `Social 67 calendar · YYYY-MM`.
2. Check the dates, themes and DJs against the Sheet. Use **Send test** to see it in your own
   inbox.
3. Press **Send**, or schedule it (for example, the 1st at 10 AM).

You can edit the text in Resend's editor before sending; the next month starts fresh from the
Sheet again.

**If something's wrong:**

- **The Sheet was wrong:** fix the Sheet, delete the draft in Resend, then run the schedule
  again: Vercel → social67 → **Schedules** → calendar-draft → **Run**. It makes a new draft
  (it never makes a second one while that month's draft exists).
- **"The Sheet couldn't be read":** check the Sheet is still published to the web as CSV
  (File → Share → Publish to web), then run the schedule again the same way.
- **No email on the 25th:** Vercel → social67 → Schedules → calendar-draft shows each run; a
  failed run is red, with details in the logs.

**What the email always says** (`src/content/emails/calendar.ts`): lesson 7:30 PM, social
8:30–11:30 PM, $12 with the lesson, The Press Club; RSVP on Eventbrite; Paso Unido courses
(Wednesdays free during a course); Instagram and Facebook; why you're getting it and an
**Unsubscribe** link; "a program of Dance On The Edge, a 501(c)(3) nonprofit"; and the postal
address US law requires in every marketing email: **Social 67 · The Press Club, 1119 21st St,
Sacramento, CA 95811** (owner, December 14, 2026). Changing that wording needs the owner's
yes and a PR.
