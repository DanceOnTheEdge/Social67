# 0009 · The monthly calendar email (Slice S4)

**Status:** the plan was approved by the owner on December 13, 2026. The sign-up wording and
Privacy Policy v3 are approved when the owner merges the S4.1 PR; the email's wording when the
owner merges S4.2.

## Decisions

- **Two steps.** S4.1 adds the sign-up form, Privacy Policy v3 and the Resend setup. S4.2
  builds a draft of next month's email from the calendar Sheet on the 25th, for the owner to
  review and send.
- **Joining is the opt-in** (owner): no confirmation email, like Paso Unido's interest list.
  The form asks for a **first name and email** and says what you're agreeing to; each contact
  records the version of that wording (`CONSENT_VERSION` in `src/content/signup.ts`: change it
  whenever the wording changes).
- **Where the list lives.** Contacts in Resend (Dance On The Edge's account), in the segment
  **"Social 67 calendar"** (who the monthly email goes to) and opted in to the topic **"Social
  67 monthly calendar"** (what unsubscribing turns off), with the properties `s67_consent` and
  `s67_source`.
  Unsubscribing (the link in every email) leaves only that topic. No list is kept anywhere
  else. Signing up again after unsubscribing is a new opt-in.
- **Only the live site writes to Resend.** Previews, local runs and tests use a fake that
  changes nothing. `RESEND_API_KEY`, `RESEND_TOPIC_ID` and `RESEND_SEGMENT_ID` are Vercel
  variables for
  **Production only**.
- **Bots and typos.** Vercel BotID checks each sign-up invisibly (no puzzle), on Vercel only.
  Names that look like links or markup are refused, and so are email domains that can't
  receive mail (ported from Paso Unido). No personal data is ever logged.
- **Measurement.** A successful sign-up sends `calendar_signup` to Google Analytics (a key
  event since December 14, 2026) and `CalendarSignup` to the Meta Pixel, never the name or email. It is
  a good conversion for Google Ad Grants (slice S3.4).
- **Sender.** Emails come from **Social 67 <info@social67.com>** with replies to
  info@social67.com. social67.com is added to Resend, with its records on `send.social67.com`
  and `resend._domainkey.social67.com`, so Google's mail records are untouched. Open and click
  tracking stay **off** in Resend (Privacy Policy v3 says so).
- **Privacy Policy v3** describes the form, Resend, the bot check and the sign-up
  measurement. v1 and v2 stay online unchanged.
- **The draft (S4.2).** On the 25th at 9 AM Pacific, a scheduled job (Vercel Schedules, a
  private function with no public address) builds next month's email from the Sheet and saves
  it in Resend as a **draft** broadcast to the segment "Social 67 calendar", for people opted
  in to the topic. Nothing is ever sent automatically: the owner reviews it and presses send.
  At most one draft per month. If the Sheet can't be read, no draft is made and the owner is
  told. Each run emails info@social67.com.
- **Postal address** (owner, December 14, 2026). US law (CAN-SPAM) requires a postal address
  in every marketing email. The email shows **Social 67 · The Press Club, 1119 21st St,
  Sacramento, CA 95811**. No address for Dance On The Edge is published.
- **From** "Social 67 <info@social67.com>", replies to info@social67.com. No open or click
  tracking (social67.com's Resend settings); links carry `utm_medium=email` and
  `utm_campaign=calendar-YYYY-MM`.
