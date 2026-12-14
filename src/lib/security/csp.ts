/**
 * The site's Content-Security-Policy: the browser may only run our own code and load the few
 * outside things the page uses (the hero video and its poster on Cloudinary). Modelled on
 * Paso Unido's src/lib/security/csp.ts. The page is static, so per-request nonces aren't
 * possible; inline scripts stay allowed, as the Next.js guide recommends ("Without nonces").
 * Google Analytics and the Meta Pixel (Slice S3.2, decision 0006) are listed by name.
 * Imported by next.config.ts, so plain TypeScript without path aliases.
 */
const CLOUDINARY = "https://res.cloudinary.com";
// Google Analytics sends data to google-analytics.com and, newer, www.google.com/g/collect
// (as seen on Paso Unido's live site).
const GOOGLE = [
  "https://www.googletagmanager.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://www.google.com",
];
const META = ["https://connect.facebook.net", "https://www.facebook.com"];
// Vercel's comment toolbar, on preview deployments only.
const VERCEL_TOOLBAR = ["https://vercel.live"];

export interface CspOptions {
  /** A Vercel preview deployment (adds the comment toolbar). */
  preview?: boolean;
  /** `next dev` (adds what hot reloading needs). */
  dev?: boolean;
  /** The site is served over https (Vercel): ask browsers to upgrade any http request. */
  upgradeInsecureRequests?: boolean;
}

export function contentSecurityPolicy({
  preview = false,
  dev = false,
  upgradeInsecureRequests = false,
}: CspOptions = {}): string {
  const toolbar = preview ? VERCEL_TOOLBAR : [];
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(dev ? ["'unsafe-eval'"] : []),
      "https://www.googletagmanager.com",
      "https://connect.facebook.net",
      ...toolbar,
    ],
    "style-src": ["'self'", "'unsafe-inline'", ...toolbar],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      CLOUDINARY,
      ...GOOGLE,
      "https://www.facebook.com",
      ...(preview ? [...toolbar, "https://vercel.com"] : []),
    ],
    "font-src": ["'self'", ...(preview ? [...toolbar, "https://assets.vercel.com"] : [])],
    "media-src": ["'self'", CLOUDINARY],
    "connect-src": [
      "'self'",
      ...GOOGLE,
      ...META,
      ...(dev ? ["ws:"] : []),
      ...(preview ? [...toolbar, "wss://ws-us3.pusher.com"] : []),
    ],
    "frame-src": toolbar.length ? toolbar : ["'none'"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  const policy = Object.entries(directives).map(
    ([name, sources]) => `${name} ${sources.join(" ")}`,
  );
  if (upgradeInsecureRequests) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}
