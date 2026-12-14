/**
 * Whether Google Analytics and the Meta Pixel may run, and what we report (decision 0006).
 * On by default with an opt-out on /privacy-choices; always off when the browser sends
 * Global Privacy Control. Same model as Paso Unido's src/lib/attribution/consent.ts.
 * Pure helpers, so they can be unit-tested.
 */
export const CONSENT_COOKIE = "s67_analytics";
export const CONSENT_EVENT = "s67-consent-change";

export function measurementAllowed(input: { gpc: boolean; choice: string | null | undefined }) {
  if (input.gpc) return false;
  return input.choice !== "off";
}

/** One cookie's value from document.cookie. */
export function readCookie(cookies: string, name: string): string | undefined {
  for (const part of cookies.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return decodeURIComponent(value.join("="));
  }
  return undefined;
}

/** The analytics cookies to clear when someone opts out. */
export const TRACKING_COOKIE = /^(_ga|_ga_[A-Z0-9]+|_gid|_fbp|_fbc)$/;

const KEEP_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
]);

/** An address that is safe to report: only campaign parameters are kept. */
export function safeLocation(href: string): string {
  const url = new URL(href);
  for (const key of [...url.searchParams.keys()]) {
    if (!KEEP_PARAMS.has(key)) url.searchParams.delete(key);
  }
  url.hash = "";
  return url.toString();
}

/** The clicks we measure (the roadmap's key events). */
export type LinkEvent = "rsvp_click" | "directions_click" | "paso_unido_click";

/** Which measured click a link is, from where it goes; null for every other link. */
export function linkEvent(href: string): LinkEvent | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "");
  if (host === "eventbrite.com" || host.endsWith(".eventbrite.com")) return "rsvp_click";
  if (host === "google.com" && url.pathname.startsWith("/maps")) return "directions_click";
  if (host === "maps.google.com" || host === "maps.app.goo.gl") return "directions_click";
  if (host === "pasounido.com") return "paso_unido_click";
  return null;
}

/** What the Meta Pixel calls each click (custom events: these are clicks, not leads). */
export const META_EVENT: Record<LinkEvent, string> = {
  rsvp_click: "RSVPClick",
  directions_click: "DirectionsClick",
  paso_unido_click: "PasoUnidoClick",
};

/** A calendar email sign-up (decision 0009), reported after it succeeds. */
export const SIGNUP_EVENT = "calendar_signup";
export const META_SIGNUP_EVENT = "CalendarSignup";
