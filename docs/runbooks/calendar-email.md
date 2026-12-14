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
   sign up get it). **Audience → Segments**: "Social 67 calendar" (added December 14, 2026:
   a broadcast needs a segment, and this keeps Social 67's list apart from anyone else's in the
   shared account). **Contacts → Properties**: `s67_consent` and `s67_source` (text).
4. **Resend → API Keys**: "Social 67 site", full access (it adds contacts and, in S4.2,
   saves drafts). Resend can't limit a key to one list, so it could also reach Paso Unido's
   contacts in the shared account; only this site's code uses it.
5. **Vercel → social67 → Environment Variables, Production only**: `RESEND_API_KEY`
   (sensitive), `RESEND_TOPIC_ID` (the topic's id) and `RESEND_SEGMENT_ID` (the segment's id). If the key is ever lost or leaked:
   make a new key in Resend, replace `RESEND_API_KEY`, redeploy, then delete the old key.
6. **Still to do after the merge — Google Analytics → Admin → Key events**: mark
   `calendar_signup` once it has appeared (with the owner's yes).

## Checking it works (after the S4.1 merge)

Sign up on social67.com with your own address. In Resend → Contacts you should see it, in the
segment, opted in to the topic, with `s67_consent` set. Then delete that contact if you like.

## Who's on the list

Resend → Contacts, filtered to the segment "Social 67 calendar". To remove someone who asks: open the contact and
delete it (or opt it out of the topic).

## The monthly draft

Built on the 25th (slice S4.2): steps for reviewing and sending will be added here.
