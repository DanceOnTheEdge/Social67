import { djLabel, formatShort, monthName, type Night } from "@/lib/calendar/nights";
import { EVENTBRITE, SITE_URL } from "@/lib/site";

/**
 * The monthly calendar email (decision 0009, slice S4.2). Built from the owner's calendar Sheet
 * on the 25th and saved in Resend as a draft; the owner reviews it and presses Send. The owner
 * approved this wording by merging the S4.2 PR.
 *
 * `{{{contact.first_name|there}}}` and `{{{RESEND_UNSUBSCRIBE_URL}}}` are filled in by Resend
 * for each person. Sheet text is escaped, and braces removed so it can't add its own.
 */

/** The sender's postal address, required in every marketing email (CAN-SPAM; owner, Dec 14). */
export const POSTAL_ADDRESS = "Social 67 · The Press Club, 1119 21st St, Sacramento, CA 95811";
export const FROM = "Social 67 <info@social67.com>";
export const REPLY_TO = "info@social67.com";

export interface CalendarEmail {
  /** Resend's internal name for the broadcast; also how a month's draft is recognized. */
  name: string;
  subject: string;
  previewText: string;
  html: string;
  text: string;
}

export const broadcastName = (key: string) => `Social 67 calendar · ${key}`;

const clean = (value: string) => value.replace(/[{}]/g, "");
const escape = (value: string) =>
  clean(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** "Salsa & bachata night · DJ Rafa · Bring a friend", or "No social · Venue closed". */
function describe(night: Night): string {
  const parts = night.off
    ? ["No social", night.note]
    : [night.theme ?? "Salsa & bachata night", night.dj && djLabel(night.dj), night.note];
  return parts
    .filter((p): p is string => Boolean(p))
    .map(clean)
    .join(" · ");
}

const tag = (url: string, key: string, content: string) => {
  const u = new URL(url);
  u.searchParams.set("utm_source", "social67");
  u.searchParams.set("utm_medium", "email");
  u.searchParams.set("utm_campaign", `calendar-${key}`);
  u.searchParams.set("utm_content", content);
  return u.toString();
};

export function calendarEmail(key: string, nights: readonly Night[]): CalendarEmail {
  const month = monthName(key).split(" ")[0]; // "January"
  const on = nights.filter((n) => !n.off);
  const themed = on.find((n) => n.theme);
  const links = {
    site: tag(SITE_URL, key, "calendar-email"),
    paso: tag("https://www.pasounido.com/classes", key, "calendar-email"),
    rsvp: EVENTBRITE,
    instagram: "https://www.instagram.com/socialsix7",
    facebook: "https://www.facebook.com/socialsix7",
  };

  const subject = `Your ${month} at Social 67`;
  const previewText = themed
    ? `${formatShort(themed.date)}: ${clean(themed.theme!)}, and every Wednesday's lineup.`
    : on.length
      ? "Salsa and bachata every Wednesday at The Press Club."
      : `No socials in ${month}. Here's why.`;
  const intro = on.length
    ? "Here's what's on at The Press Club this month. Clear your Wednesdays; your dance shoes already did."
    : `There are no socials in ${month}. We'll be back soon, and you'll hear it here first.`;

  const text = [
    `${month} at Social 67`,
    "",
    "Hi {{{contact.first_name|there}}},",
    "",
    intro,
    "",
    ...nights.map((n) => `${formatShort(n.date)}: ${describe(n)}`),
    "",
    "Lesson 7:30 PM · Social 8:30–11:30 PM · $12, lesson included",
    "The Press Club in Midtown, 1119 21st St, Sacramento",
    "",
    `RSVP on Eventbrite: ${links.rsvp}`,
    `Everything else: ${links.site}`,
    "",
    "New to salsa or bachata? Start with a Paso Unido course. While you're in one, every Wednesday at Social 67 is free, lesson included.",
    links.paso,
    "",
    `Follow us for photos and videos from the floor: Instagram ${links.instagram} · Facebook ${links.facebook}`,
    "",
    "—",
    "You're getting this because you signed up for Social 67's monthly calendar at social67.com.",
    "Unsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}",
    "Questions? Just reply, or write to info@social67.com.",
    "Social 67 is a program of Dance On The Edge, a 501(c)(3) nonprofit.",
    POSTAL_ADDRESS,
  ].join("\n");

  const font = "font-family:Poppins,Helvetica,Arial,sans-serif;";
  const p = (body: string, extra = "") =>
    `<p style="margin:0 0 16px;${font}font-size:16px;line-height:1.5;color:#111111;${extra}">${body}</p>`;
  // Our own links only (never Sheet text), so the unsubscribe placeholder keeps its braces.
  const a = (href: string, label: string) =>
    `<a href="${href.replace(/&/g, "&amp;")}" style="color:#111111;font-weight:600;text-decoration:underline;">${label}</a>`;
  const rows = nights
    .map(
      (n) =>
        `<tr><td style="padding:10px 12px 10px 0;${font}font-size:16px;font-weight:700;color:#111111;white-space:nowrap;vertical-align:top;border-top:1px solid #e5e5e5;">${escape(formatShort(n.date))}</td>` +
        `<td style="padding:10px 0;${font}font-size:16px;line-height:1.4;color:${n.off ? "#555555" : "#111111"};vertical-align:top;border-top:1px solid #e5e5e5;">${escape(describe(n))}</td></tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f4;">
<div style="display:none;max-height:0;overflow:hidden;">${escape(previewText)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-top:6px solid #ffcc00;">
<tr><td style="padding:28px 24px 8px;">
<h1 style="margin:0 0 20px;${font}font-size:26px;line-height:1.2;color:#111111;">${escape(month)} at Social 67</h1>
${p("Hi {{{contact.first_name|there}}},")}
${p(escape(intro))}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border-bottom:1px solid #e5e5e5;">${rows}</table>
${p("<strong>Lesson 7:30&nbsp;PM · Social 8:30–11:30&nbsp;PM · $12, lesson included</strong><br>The Press Club in Midtown, 1119 21st St, Sacramento")}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;"><tr><td style="background:#ffcc00;border-radius:999px;">
<a href="${links.rsvp}" style="display:inline-block;padding:12px 24px;${font}font-size:16px;font-weight:700;color:#111111;text-decoration:none;">RSVP on Eventbrite</a>
</td></tr></table>
${p(`New to salsa or bachata? ${a(links.paso, "Start with a Paso Unido course")}. While you're in one, every Wednesday at Social 67 is free, lesson included.`)}
${p(`Follow us for photos and videos from the floor: ${a(links.instagram, "Instagram")} · ${a(links.facebook, "Facebook")}. Everything else is at ${a(links.site, "social67.com")}.`)}
</td></tr>
<tr><td style="padding:16px 24px 24px;border-top:1px solid #e5e5e5;">
${p(`You're getting this because you signed up for Social 67's monthly calendar at social67.com. ${a("{{{RESEND_UNSUBSCRIBE_URL}}}", "Unsubscribe")}. Questions? Just reply, or write to ${a("mailto:info@social67.com", "info@social67.com")}.`, "font-size:14px;color:#444444;")}
${p(`Social 67 is a program of Dance On The Edge, a 501(c)(3) nonprofit.<br>${escape(POSTAL_ADDRESS)}`, "font-size:14px;color:#444444;margin:0;")}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  return { name: broadcastName(key), subject, previewText, html, text };
}

/** The note to info@social67.com that a draft is waiting (plain text, not a broadcast). */
export function draftReadyNotice(key: string, nights: readonly Night[]) {
  const month = monthName(key);
  const off = nights.filter((n) => n.off).length;
  const themed = nights.filter((n) => !n.off && n.theme).length;
  return {
    subject: `Your ${month} calendar email is ready to check`,
    text: [
      `The ${month} calendar email is saved as a draft in Resend. Nothing has been sent.`,
      "",
      `It lists ${nights.length} Wednesdays: ${nights.length - off} on (${themed} with a theme), ${off} off.`,
      "",
      "To send it:",
      `1. Open https://resend.com/broadcasts and choose "${broadcastName(key)}".`,
      "2. Check the dates, themes and DJs against your Sheet. Send a test to yourself if you like.",
      "3. Press Send (or schedule it).",
      "",
      "Something wrong? Fix the Sheet, delete this draft in Resend, then run the schedule again:",
      "Vercel → social67 → Schedules → calendar-draft → Run. Steps: docs/runbooks/calendar-email.md",
    ].join("\n"),
  };
}

/** The note when the Sheet couldn't be read, so no draft was made. */
export function sheetUnreadableNotice(key: string) {
  const month = monthName(key);
  return {
    subject: `No ${month} calendar email yet: the Sheet couldn't be read`,
    text: [
      `The site couldn't read the calendar Sheet, so it didn't make the ${month} calendar email.`,
      "",
      "Check that the Sheet is still published to the web as CSV (File → Share → Publish to web),",
      "then run the schedule again: Vercel → social67 → Schedules → calendar-draft → Run.",
      "Steps: docs/runbooks/calendar-email.md",
    ].join("\n"),
  };
}
