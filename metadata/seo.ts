import type { Metadata } from "next";

import { siteConfig } from "./site";

export const homeTitle = `${siteConfig.name} — Privacy-first developer tools`;

export function absoluteUrl(path: string) {
  // Match Next's trailingSlash:false normalization of homepage canonical/OG URLs.
  return path === "/" ? siteConfig.url : new URL(path, siteConfig.url).href;
}

export function isNonProductionDeployment(
  environment = process.env.VERCEL_ENV,
) {
  return Boolean(environment && environment !== "production");
}

export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const url = absoluteUrl(path);
  const image = {
    url: absoluteUrl("/social-image"),
    width: 1200,
    height: 630,
    alt: "DevUtilsHub — privacy-first developer tools",
  };

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      siteName: siteConfig.name,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
