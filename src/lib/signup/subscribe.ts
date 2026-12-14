import { CONSENT_VERSION } from "@/content/signup";
import { type ResendRequest, resendClient } from "@/lib/email/resend";

import type { Signup } from "./form";

/**
 * Adds someone to the monthly calendar email (decision 0009): a contact in Resend, in the
 * segment RESEND_SEGMENT_ID names ("Dance On The Edge newsletter", shared with the Dance On The
 * Edge newsletter since decision 0010) and opted in to the "Social 67 monthly calendar" topic.
 * The topic is what brings the monthly email (it reaches only people opted in to it) and what
 * unsubscribing turns off. The contact records the consent version they agreed to. Joining is
 * the opt-in (no confirmation email, owner's choice).
 *
 * Only the live site (Vercel production) talks to Resend. Previews, local runs and tests use a
 * fake that changes nothing, so test sign-ups never reach the real list.
 */
export type SubscribeResult = "ok" | "error";

type Env = Record<string, string | undefined>;

export async function subscribe(
  person: Signup,
  env: Env = process.env,
  makeClient: (apiKey: string) => ResendRequest = resendClient,
): Promise<SubscribeResult> {
  if (env.VERCEL_ENV !== "production") return "ok"; // fake mode
  if (!env.RESEND_API_KEY || !env.RESEND_TOPIC_ID || !env.RESEND_SEGMENT_ID) {
    console.error("calendar sign-up: a RESEND_ setting is missing");
    return "error";
  }
  const resend = makeClient(env.RESEND_API_KEY);
  const segmentId = env.RESEND_SEGMENT_ID;
  const topics = [{ id: env.RESEND_TOPIC_ID, subscription: "opt_in" }];
  const properties = { s67_consent: CONSENT_VERSION, s67_source: "social67.com" };

  try {
    const created = await resend("/contacts", {
      method: "POST",
      body: {
        email: person.email,
        first_name: person.firstName,
        segments: [{ id: segmentId }],
        topics,
        properties,
      },
    });
    if (created.ok) return "ok";
    // Already a contact (for example, signing up again after unsubscribing): joining again
    // is a new opt-in to this topic, with the new name and consent version.
    if (created.status === 409 || created.status === 422) {
      const contact = `/contacts/${encodeURIComponent(person.email)}`;
      const updated = await resend(contact, {
        method: "PATCH",
        body: { first_name: person.firstName, properties },
      });
      const joined = await resend(`${contact}/segments/${segmentId}`, { method: "POST" });
      const optedIn = await resend(`${contact}/topics`, { method: "PATCH", body: { topics } });
      if (updated.ok && joined.ok && optedIn.ok) return "ok";
      console.error(
        "calendar sign-up: update failed",
        updated.status,
        joined.status,
        optedIn.status,
      );
      return "error";
    }
    console.error("calendar sign-up: Resend answered", created.status);
    return "error";
  } catch (error) {
    // Status and error name only: never the person's details.
    console.error("calendar sign-up: request failed", (error as Error).name);
    return "error";
  }
}
