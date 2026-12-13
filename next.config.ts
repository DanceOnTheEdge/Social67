import type { NextConfig } from "next";

import { contentSecurityPolicy } from "./src/lib/security/csp";

/**
 * Search engines may index the site only when this is exactly "true". It is set in Vercel
 * when social67.com points at Vercel (Slice S1.3); until then the *.vercel.app copies stay
 * out of search results.
 */
const indexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";

const csp = contentSecurityPolicy({
  preview: process.env.VERCEL_ENV === "preview",
  dev: process.env.NODE_ENV === "development",
  // Only on the https site: local and e2e servers run on plain http://localhost.
  upgradeInsecureRequests: Boolean(process.env.VERCEL),
});

/** Baseline security headers for every response. */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" }, // no one may embed our page (clickjacking)
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(indexable ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
