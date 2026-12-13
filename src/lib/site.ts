/**
 * Site-wide settings. Imported by next.config.ts, so plain TypeScript without path aliases.
 */
export const SITE_URL = "https://social67.com";

export const EVENTBRITE = "https://www.eventbrite.com/o/social-67-110388883731";

export const socialLinks = [
  "https://www.instagram.com/socialsix7",
  "https://www.facebook.com/socialsix7",
  "https://www.tiktok.com/@social67_",
  "https://www.youtube.com/@social67",
  EVENTBRITE,
];

/**
 * Search engines may index the site only when this is exactly "true". It is set in Vercel
 * when social67.com points at Vercel (Slice S1.3); until then every response says noindex and
 * the sitemap is empty, so the *.vercel.app copies stay out of search results.
 */
export function isIndexable(): boolean {
  return process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";
}
