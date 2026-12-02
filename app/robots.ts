import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/metadata/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    // Previews use noindex headers/meta instead of blocking crawlers from
    // discovering those directives. The sitemap always points to production.
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
