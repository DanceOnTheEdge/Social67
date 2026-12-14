import type { MetadataRoute } from "next";

import { SITE_URL, isIndexable } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!isIndexable()) return []; // nothing to list before the DNS switch
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
