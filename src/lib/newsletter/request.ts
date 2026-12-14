import { NEWSLETTER_TOPICS, newsletterMessages, type TopicKey } from "@/content/newsletter";

/**
 * Checks a newsletter sign-up sent by the danceontheedge.com form (decision 0010). Pure, so
 * it can be unit-tested. The email is required; the first name is optional; at least one
 * topic must be ticked, and only the ticked topics are subscribed.
 */
export interface NewsletterSignup {
  email: string;
  firstName: string;
  topics: TopicKey[];
}

export type ParsedRequest =
  | { kind: "signup"; signup: NewsletterSignup }
  /** The hidden "website" field was filled in: a bot. Answer as if it worked. */
  | { kind: "bot" }
  | { kind: "invalid"; message: string };

const NAME_MAX = 50;
const EMAIL_MAX = 254;
// One @, no spaces, a dot in the domain: the mail-domain check does the rest.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// The name is used in "Hi …" in emails: no links, addresses or markup (as in decision 0009).
const NOT_A_NAME = /https?:|www\.|@|[<>{}[\]\\/]/i;
const KEYS = new Set<string>(NEWSLETTER_TOPICS.map((t) => t.key));

export function parseNewsletterRequest(body: unknown): ParsedRequest {
  const data = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  if (typeof data.website === "string" && data.website.trim() !== "") return { kind: "bot" };

  const email = text(data.email).trim().toLowerCase();
  if (email.length > EMAIL_MAX || !EMAIL.test(email)) {
    return { kind: "invalid", message: newsletterMessages.invalid };
  }
  const firstName = text(data.firstName).replace(/\s+/g, " ").trim();
  if (firstName.length > NAME_MAX || NOT_A_NAME.test(firstName)) {
    return { kind: "invalid", message: newsletterMessages.invalidName };
  }
  const ticked = Array.isArray(data.topics) ? data.topics : [];
  const topics = NEWSLETTER_TOPICS.map((t) => t.key).filter((key) => ticked.includes(key));
  if (topics.length === 0 || ticked.some((key) => typeof key !== "string" || !KEYS.has(key))) {
    return { kind: "invalid", message: newsletterMessages.noTopics };
  }
  return { kind: "signup", signup: { email, firstName, topics } };
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}
