import { createHash } from "node:crypto";

import {
  NEWSLETTER_CONSENT_VERSION,
  NEWSLETTER_SEGMENT_ID,
  NEWSLETTER_TOPICS,
  SOCIAL67_CALENDAR_SEGMENT_ID,
  welcomeEmail,
} from "@/content/newsletter";
import { newsletterWelcome } from "@/content/emails/newsletter-welcome";
import { type ResendRequest, resendClient } from "@/lib/email/resend";

import type { NewsletterSignup } from "./request";

/**
 * Adds someone to the Dance On The Edge newsletter (decision 0010): a contact in Resend in
 * the "Dance On The Edge newsletter" segment, opted in to the topics they ticked (and only
 * those: topics they left unticked are not touched), with the consent version. Ticking
 * "Social 67 nights" also joins the "Social 67 calendar" segment. Then a short welcome email.
 *
 * Only the live site (Vercel production) talks to Resend. Previews, local runs and tests use a
 * fake that changes nothing and sends nothing.
 */
export type SubscribeResult = "ok" | "error";

type Env = Record<string, string | undefined>;

export async function subscribeNewsletter(
  person: NewsletterSignup,
  env: Env = process.env,
  makeClient: (apiKey: string) => ResendRequest = resendClient,
): Promise<SubscribeResult> {
  if (env.VERCEL_ENV !== "production") return "ok"; // fake mode
  if (!env.RESEND_API_KEY) {
    console.error("newsletter sign-up: RESEND_API_KEY is missing");
    return "error";
  }
  const resend = makeClient(env.RESEND_API_KEY);
  const segments = [NEWSLETTER_SEGMENT_ID];
  if (person.topics.includes("social67")) segments.push(SOCIAL67_CALENDAR_SEGMENT_ID);
  const topics = NEWSLETTER_TOPICS.filter((t) => person.topics.includes(t.key)).map((t) => ({
    id: t.id,
    subscription: "opt_in",
  }));
  const properties = {
    dote_consent: NEWSLETTER_CONSENT_VERSION,
    dote_source: "danceontheedge.com",
  };

  try {
    const created = await resend("/contacts", {
      method: "POST",
      body: {
        email: person.email,
        ...(person.firstName ? { first_name: person.firstName } : {}),
        segments: segments.map((id) => ({ id })),
        topics,
        properties,
      },
    });
    if (!created.ok) {
      // Already a contact (a Social 67 subscriber, or signing up again): joining again is a
      // new opt-in to the ticked topics. A blank first name keeps the one we have.
      if (created.status !== 409 && created.status !== 422) {
        console.error("newsletter sign-up: Resend answered", created.status);
        return "error";
      }
      const contact = `/contacts/${encodeURIComponent(person.email)}`;
      const results = [
        await resend(contact, {
          method: "PATCH",
          body: { ...(person.firstName ? { first_name: person.firstName } : {}), properties },
        }),
        ...(await Promise.all(
          segments.map((id) => resend(`${contact}/segments/${id}`, { method: "POST" })),
        )),
        await resend(`${contact}/topics`, { method: "PATCH", body: { topics } }),
      ];
      if (!results.every((r) => r.ok)) {
        console.error("newsletter sign-up: update failed", results.map((r) => r.status).join(","));
        return "error";
      }
    }
  } catch (error) {
    // Error name only: never the person's details.
    console.error("newsletter sign-up: request failed", (error as Error).name);
    return "error";
  }

  // The sign-up is saved; a welcome email that fails to send doesn't undo it.
  await sendWelcome(person, resend);
  return "ok";
}

async function sendWelcome(person: NewsletterSignup, resend: ResendRequest) {
  const email = newsletterWelcome(person.firstName, person.topics);
  // One welcome per address per day, however often the form is sent (Resend keeps
  // idempotency keys for 24 hours), so the form can't be used to flood someone's inbox.
  const day = new Date().toISOString().slice(0, 10);
  const hash = createHash("sha256").update(person.email).digest("hex").slice(0, 32);
  try {
    const sent = await resend("/emails", {
      method: "POST",
      idempotencyKey: `dote-newsletter-welcome/${hash}/${day}`,
      body: {
        from: welcomeEmail.from,
        to: [person.email],
        reply_to: welcomeEmail.replyTo,
        subject: email.subject,
        html: email.html,
        text: email.text,
      },
    });
    // 409: the same key with a different payload (they re-signed today with other topics).
    if (!sent.ok && sent.status !== 409) {
      console.error("newsletter sign-up: welcome email not sent", sent.status);
    }
  } catch (error) {
    console.error("newsletter sign-up: welcome email failed", (error as Error).name);
  }
}
