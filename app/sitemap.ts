import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/metadata/seo";
import { tools } from "@/tools/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/") },
    ...tools
      .filter((tool) => tool.availability === "available")
      .map((tool) => ({ url: absoluteUrl(`/tools/${tool.slug}`) })),
  ];
}
