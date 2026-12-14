import { NEWSLETTER_TOPICS, type TopicKey, welcomeEmail } from "@/content/newsletter";

/**
 * The welcome email after a Dance On The Edge newsletter sign-up (decision 0010): plain,
 * short, and lists only the topics the person ticked. The owner approves the wording (in
 * src/content/newsletter.ts) by merging the PR.
 */
export interface WelcomeEmail {
  subject: string;
  html: string;
  text: string;
}

const escape = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export function newsletterWelcome(firstName: string, topics: readonly TopicKey[]): WelcomeEmail {
  const labels = NEWSLETTER_TOPICS.filter((t) => topics.includes(t.key)).map((t) => t.label);
  const w = welcomeEmail;
  const font = "font-family:Lato,Helvetica,Arial,sans-serif;";
  const p = (inner: string, style = "") =>
    `<p style="margin:0 0 16px;${font}font-size:16px;line-height:1.5;color:#111111;${style}">${inner}</p>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(w.subject)}</title></head>
<body style="margin:0;padding:0;background:#ffffff;">
<div style="max-width:560px;margin:0 auto;padding:24px 20px;">
${p(escape(w.greeting(firstName)))}
${p(escape(w.intro))}
<ul style="margin:0 0 16px;padding-left:20px;${font}font-size:16px;line-height:1.5;color:#111111;">
${labels.map((l) => `<li>${escape(l)}</li>`).join("\n")}
</ul>
${p(escape(w.outro))}
${p(`${escape(w.signoff)}<br>${escape(w.team)}`)}
${p(escape(w.footer), "font-size:14px;color:#444444;margin:24px 0 0;")}
</div>
</body>
</html>`;

  const text = [
    w.greeting(firstName),
    "",
    w.intro,
    ...labels.map((l) => `- ${l}`),
    "",
    w.outro,
    "",
    w.signoff,
    w.team,
    "",
    w.footer,
  ].join("\n");

  return { subject: w.subject, html, text };
}
