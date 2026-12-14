import { NEWSLETTER_ORIGIN } from "@/content/newsletter";

/**
 * CORS for /api/newsletter (decision 0010): only pages on https://www.danceontheedge.com may
 * read the answer. Other sites get no Access-Control-Allow-Origin, so browsers block them,
 * and the endpoint refuses their sign-ups too. Local runs and previews also allow
 * localhost, so the snippet can be tried before it goes on Squarespace.
 */
export function allowedOrigin(
  origin: string | null,
  env: Record<string, string | undefined> = process.env,
): string | null {
  if (origin === NEWSLETTER_ORIGIN) return origin;
  if (env.VERCEL_ENV !== "production" && origin !== null && isLocalhost(origin)) return origin;
  return null;
}

export function corsHeaders(origin: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function isLocalhost(origin: string): boolean {
  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}
