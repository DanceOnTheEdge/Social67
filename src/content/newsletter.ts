/**
 * The Dance On The Edge newsletter sign-up (decision 0010). Its form lives on
 * danceontheedge.com (a Squarespace code block, docs/newsletter/squarespace-snippet.html)
 * and posts to this site's /api/newsletter. The owner approves this wording by merging the
 * PR. If the consent line in the snippet changes, change CONSENT_VERSION too: every contact
 * in Resend records the version they agreed to.
 */
export const NEWSLETTER_CONSENT_VERSION = "dote-newsletter-2026-12-14";

/** The only page allowed to call the endpoint from a browser (CORS). */
export const NEWSLETTER_ORIGIN = "https://www.danceontheedge.com";

/**
 * Resend IDs (owner, December 14, 2026). Not secrets: they are useless without the API key.
 * "Dance On The Edge newsletter" is the one segment for every list, the Social 67 calendar
 * included (its RESEND_SEGMENT_ID holds the same ID). Topics decide who gets which email.
 */
export const NEWSLETTER_SEGMENT_ID = "e0471a79-b264-46b8-88a5-ef0754b4f65a";

export const NEWSLETTER_TOPICS = [
  {
    key: "events",
    label: "Free events & Latin Dance Market",
    id: "2db11a0b-5ab7-453f-b488-ab0873c4df3b",
  },
  { key: "classes", label: "Salsa & bachata classes", id: "7120aa31-30cf-4b81-99b6-f25b13160eb3" },
  // The same topic as the social67.com sign-up: the monthly calendar email goes to this
  // segment, labelled with this topic, so ticking it is what brings that email.
  { key: "social67", label: "Social 67 nights", id: "2a1afc51-f5b4-411c-a41b-1461ec5b7b3a" },
  {
    key: "volunteer",
    label: "Volunteer & vendor opportunities",
    id: "fd840227-0cb1-4f60-9b51-a821c74c4629",
  },
] as const;

export type TopicKey = (typeof NEWSLETTER_TOPICS)[number]["key"];

/** Answers the endpoint gives; the snippet shows them as they are. */
export const newsletterMessages = {
  invalid: "Please check your email address.",
  invalidName: "Please check your first name (letters only, no links).",
  noTopics: "Please pick at least one thing you'd like to hear about.",
  undeliverable: (email: string) => `${email} can't receive email. Mind checking it for a typo?`,
  tooMany: "That's a lot of sign-ups in a row. Please wait a few minutes and try again.",
  error:
    "Something went wrong on our side, so you're not signed up yet. Please try again, or email info@danceontheedge.com.",
} as const;

/** The short welcome email, sent once a sign-up is saved. */
export const welcomeEmail = {
  from: "Dance On The Edge <info@danceontheedge.com>",
  replyTo: "info@danceontheedge.com",
  subject: "You're on the Dance On The Edge list",
  greeting: (firstName: string) => (firstName ? `Hi ${firstName},` : "Hi there,"),
  intro: "Thanks for joining the Dance On The Edge newsletter. You'll hear from us about:",
  outro:
    "We only write when there's something worth putting your dancing shoes on for. Every newsletter has a link to unsubscribe, and you can reply to this email any time.",
  signoff: "See you on the dance floor,",
  team: "Dance On The Edge",
  footer:
    "You're getting this because you signed up at danceontheedge.com. If that wasn't you, reply and we'll take you off the list.",
} as const;
