/**
 * The monthly calendar email sign-up (Slice S4.1, decision 0009). The owner approves this
 * wording by merging the S4.1 PR. If the consent line changes, change CONSENT_VERSION too:
 * every contact in Resend records the version they agreed to.
 */
export const CONSENT_VERSION = "calendar-2026-12-15";

export const signup = {
  heading: "Get the calendar by email",
  intro:
    "One email a month with the coming Wednesdays: themes, DJs and any nights off. Short enough to read between songs.",
  firstName: "First name",
  email: "Email",
  /** Shown above the button; the Privacy Policy link follows it. */
  consent:
    "By signing up, you agree to get Social 67's monthly calendar email. Every email has a link to unsubscribe.",
  privacyLink: "How we handle your information",
  submit: "Sign me up",
  sending: "Signing you up…",
  success: (firstName: string) =>
    `You're on the list, ${firstName}! The calendar lands in your inbox near the end of each month.`,
  invalid: "Please check your first name and email address.",
  undeliverable: (email: string) => `${email} can't receive email. Mind checking it for a typo?`,
  error:
    "Something went wrong on our side, so you're not signed up yet. Please try again, or email info@social67.com.",
} as const;
