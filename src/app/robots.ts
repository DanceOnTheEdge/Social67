import type { MetadataRoute } from "next";

import { SITE_URL, isIndexable } from "@/lib/site";

/**
 * Until the DNS switch every response carries `X-Robots-Tag: noindex` (next.config.ts).
 * Crawlers are allowed in so they can read that; blocking them here would let a linked page
 * appear in search as a bare address.
 */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: "*", allow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
