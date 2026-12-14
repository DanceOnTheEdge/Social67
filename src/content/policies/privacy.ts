/**
 * Privacy Policy v1 (decision 0006): the site as it is today, with no analytics or trackers.
 * Archived: kept as published (decision 0011), online at /privacy/privacy-2026-12-13.
 */
export const PRIVACY_2026_12_13 = {
  version: "privacy-2026-12-13",
  title: "Privacy Policy",
  updated: "December 13, 2026",
  body: `Social 67 is the Wednesday salsa and bachata social of Dance On The Edge, a nonprofit based in Sacramento, California. This policy explains what information we get when you visit social67.com or come to a Social 67 night, what we do with it, and your choices.

## On this website

This website doesn't ask for your name or email, and it has no accounts, cookies, ads or analytics trackers. If that changes, we'll publish a new version of this policy first.

Like every website, ours needs a few technical details to deliver the page, such as your internet address, your browser and device type, and the page you asked for. They are handled by the services that run the site:

- **Vercel** hosts this website.
- **Cloudinary** delivers the video at the top of the page.

## When you email us

When you write to info@social67.com, we get your email address and your message, and we use them to reply. Our email runs on Google Workspace.

## Tickets on Eventbrite

Tickets and RSVPs are handled by Eventbrite under its own privacy policy. Eventbrite shares the name and email address on your ticket with us, as the organizer, and we use them only for Social 67 nights, for example to let you know if plans change.

## At the door

Paso Unido students get in free while their course runs. If that's you, give your name at the door and we'll check it against Paso Unido's list of registered students. That list comes from Paso Unido and is covered by Paso Unido's Privacy Policy.

## Links to other sites

Our pages link to Eventbrite, Instagram, Facebook, TikTok, YouTube, Google Maps (for directions) and Paso Unido. When you follow a link, that site's own privacy policy applies.

## Sharing

We don't sell your personal information, and we don't share it for advertising. We share it only with the services named above, so they can do their job, or if the law requires it.

## Your choices

To ask what information we have about you, or to have it corrected or deleted, email info@social67.com. We'll respond within 7 days, and we may first ask you to confirm who you are.

## Children

This website isn't meant for children under 13, and we don't knowingly collect their information. If you believe a child has given us their information, email us and we'll delete it.

## Changes

If we change this policy, we'll publish a new version with a new date at the top. Earlier versions stay online at their own address.

## Contact

Dance On The Edge, Sacramento, California
Privacy questions: info@social67.com
`,
} as const;

/**
 * Privacy Policy v2 (decision 0006): adds Google Analytics and the Meta Pixel, the opt-out
 * and Global Privacy Control. Published with the S3.2 PR; v1 stays online at its address.
 */
export const PRIVACY_2026_12_14 = {
  version: "privacy-2026-12-14",
  title: "Privacy Policy",
  updated: "December 14, 2026",
  body: `Social 67 is the Wednesday salsa and bachata social of Dance On The Edge, a nonprofit based in Sacramento, California. This policy explains what information we get when you visit social67.com or come to a Social 67 night, what we do with it, and your choices.

## On this website

This website doesn't ask for your name or email, and it has no accounts.

Like every website, ours needs a few technical details to deliver the page, such as your internet address, your browser and device type, and the page you asked for. They are handled by the services that run the site:

- **Vercel** hosts this website.
- **Cloudinary** delivers the video at the top of the page.

**Measuring what works:** we use Google Analytics and the Meta Pixel to see which ads and links bring people to Social 67. They record the pages you view and your clicks on our ticket (Eventbrite), directions and Paso Unido links, along with your device and browser type, the site or ad that sent you, and their own cookie ids. We never send them your name or email address. Google and Meta handle this information under their own privacy policies and may combine it with other information they have. We keep Google Analytics data for 14 months.

**Your choice:** you can turn measurement off at any time on our Your privacy choices page (linked at the bottom of every page). If your browser sends a Global Privacy Control signal, measurement stays off automatically.

## When you email us

When you write to info@social67.com, we get your email address and your message, and we use them to reply. Our email runs on Google Workspace.

## Tickets on Eventbrite

Tickets and RSVPs are handled by Eventbrite under its own privacy policy. Eventbrite shares the name and email address on your ticket with us, as the organizer, and we use them only for Social 67 nights, for example to let you know if plans change.

## At the door

Paso Unido students get in free while their course runs. If that's you, give your name at the door and we'll check it against Paso Unido's list of registered students. That list comes from Paso Unido and is covered by Paso Unido's Privacy Policy.

## Links to other sites

Our pages link to Eventbrite, Instagram, Facebook, TikTok, YouTube, Google Maps (for directions) and Paso Unido. When you follow a link, that site's own privacy policy applies.

## Sharing

We don't sell your personal information. The measurement described above is the only information we share for advertising, and you can turn it off. Otherwise we share it only with the services named above, so they can do their job, or if the law requires it.

## Your choices

To ask what information we have about you, or to have it corrected or deleted, email info@social67.com. We'll respond within 7 days, and we may first ask you to confirm who you are.

## Children

This website isn't meant for children under 13, and we don't knowingly collect their information. If you believe a child has given us their information, email us and we'll delete it.

## Changes

If we change this policy, we'll publish a new version with a new date at the top. Earlier versions stay online at their own address.

## Contact

Dance On The Edge, Sacramento, California
Privacy questions: info@social67.com
`,
} as const;

/**
 * Privacy Policy v3, the current policy (decision 0009): adds the monthly calendar email
 * sign-up (Resend), the bot check (Vercel BotID) and the sign-up measurement. Since decision
 * 0011 it is edited in place, with the owner's approval: change `updated` to the day of the
 * change. Git history keeps every earlier wording. v1 and v2 stay online, as published.
 */
export const PRIVACY_2026_12_14_V3 = {
  version: "privacy-2026-12-14-v3",
  title: "Privacy Policy",
  updated: "December 14, 2026",
  body: `Social 67 is the Wednesday salsa and bachata social of Dance On The Edge, a nonprofit based in Sacramento, California. This policy explains what information we get when you visit social67.com or come to a Social 67 night, what we do with it, and your choices.

## On this website

This website has no accounts. The only place it asks for your details is the calendar email sign-up (see below).

Like every website, ours needs a few technical details to deliver the page, such as your internet address, your browser and device type, and the page you asked for. They are handled by the services that run the site:

- **Vercel** hosts this website, and checks that sign-ups come from a person, not a bot.
- **Cloudinary** delivers the video at the top of the page.

**Measuring what works:** we use Google Analytics and the Meta Pixel to see which ads and links bring people to Social 67. They record the pages you view, your clicks on our ticket (Eventbrite), directions and Paso Unido links, and that someone signed up for the calendar email, along with your device and browser type, the site or ad that sent you, and their own cookie ids. We never send them your name or email address, even when you sign up. Google and Meta handle this information under their own privacy policies and may combine it with other information they have. We keep Google Analytics data for 14 months.

**Your choice:** you can turn measurement off at any time on our Your privacy choices page (linked at the bottom of every page). If your browser sends a Global Privacy Control signal, measurement stays off automatically.

## The calendar email

If you sign up for our monthly calendar email, we get your first name and email address, along with the date you signed up and which version of the sign-up wording you agreed to. We use them only to send you Social 67's calendar about once a month. Your address is kept with Dance On The Edge's other email contacts, but you only get the emails you signed up for: signing up for the calendar doesn't sign you up for anything else.

**Resend** keeps the list and sends the email for us. We don't track whether you open the email or which links you click, though the links to our website carry a tag so we can tell a visit came from the email.

Every email has a link to unsubscribe, and it works right away. After you unsubscribe, Resend keeps your email address marked as unsubscribed so you don't get the email again. If you'd rather we delete it completely, email info@social67.com.

## When you email us

When you write to info@social67.com, we get your email address and your message, and we use them to reply. Our email runs on Google Workspace.

## Tickets on Eventbrite

Tickets and RSVPs are handled by Eventbrite under its own privacy policy. Eventbrite shares the name and email address on your ticket with us, as the organizer, and we use them only for Social 67 nights, for example to let you know if plans change.

## At the door

Paso Unido students get in free while their course runs. If that's you, give your name at the door and we'll check it against Paso Unido's list of registered students. That list comes from Paso Unido and is covered by Paso Unido's Privacy Policy.

## Links to other sites

Our pages link to Eventbrite, Instagram, Facebook, TikTok, YouTube, Google Maps (for directions) and Paso Unido. When you follow a link, that site's own privacy policy applies.

## Sharing

We don't sell your personal information. The measurement described above is the only information we share for advertising, and you can turn it off. We never sell or share our email list. Otherwise we share your information only with the services named above, so they can do their job, or if the law requires it.

## Your choices

To ask what information we have about you, or to have it corrected or deleted, email info@social67.com. We'll respond within 7 days, and we may first ask you to confirm who you are.

## Children

This website isn't meant for children under 13, and we don't knowingly collect their information. If you believe a child has given us their information, email us and we'll delete it.

## Changes

If we change this policy, we'll update this page and the date at the top.

## Contact

Dance On The Edge, Sacramento, California
Privacy questions: info@social67.com
`,
} as const;
