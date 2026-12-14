# The monthly calendar email (Slice S4)

Decision 0009. People sign up on the home page ("Get the calendar by email"); they become
contacts in Resend, opted in to the topic **Social 67 monthly calendar**.

## One-time setup (S4.1)

Claude does each step with the owner's yes at that moment.

1. **Resend → Domains → Add `social67.com`.** Open and click tracking off.
2. **DNS at Porkbun**: add exactly the records Resend shows (on `send.social67.com` and
   `resend._domainkey.social67.com`), and optionally DMARC: `_dmarc` TXT
   `v=DMARC1; p=none; rua=mailto:info@social67.com`. Google's MX, SPF, DKIM and verification
   records are never touched. Then **Verify** in Resend (minutes to a day).
3. **Resend → Topics**: "Social 67 monthly calendar" (default: opted out, so only people who
   sign up get it). **Contacts → Properties**: `s67_consent` and `s67_source` (text).
4. **Resend → API Keys**: "Social 67 site", full access (it adds contacts and, in S4.2,
   saves drafts).
5. **Vercel → social67 → Environment Variables, Production only**: `RESEND_API_KEY` (the key,
   sensitive) and `RESEND_TOPIC_ID` (the topic's id).
6. **Google Analytics → Admin → Key events**: mark `calendar_signup` once it has appeared.

## Checking it works (after the S4.1 merge)

Sign up on social67.com with your own address. In Resend → Contacts you should see it, opted
in to the topic, with `s67_consent` set. Then delete that contact if you like.

## Who's on the list

Resend → Contacts, filtered to the topic. To remove someone who asks: open the contact and
delete it (or opt it out of the topic).

## The monthly draft

Built on the 25th (slice S4.2): steps for reviewing and sending will be added here.
