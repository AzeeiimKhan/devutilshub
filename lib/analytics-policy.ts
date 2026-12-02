import { siteConfig } from "@/metadata/site";

// Only static product identifiers belong here. Never add labels read from the DOM.
export const analyticsTools = {
  "json-formatter": {
    title: "JSON Formatter",
    actions: ["format", "minify", "validate"],
  },
  "json-validator": { title: "JSON Validator", actions: ["validate"] },
  "json-compare": { title: "JSON Compare", actions: ["compare"] },
  base64: { title: "Base64 Encode / Decode", actions: ["encode", "decode"] },
  "url-encode-decode": {
    title: "URL Encode / Decode",
    actions: ["encode", "decode"],
  },
  "jwt-decoder": { title: "JWT Decoder", actions: ["decode"] },
  "uuid-generator": { title: "UUID Generator", actions: ["generate"] },
  "timestamp-converter": { title: "Timestamp Converter", actions: ["convert"] },
  "hash-generator": {
    title: "Hash Generator - SHA-256, SHA-1 & MD5",
    actions: ["generate"],
  },
} as const;

export type AnalyticsTool = keyof typeof analyticsTools;
export type AnalyticsConsent = "granted" | "denied";

export function measurementId(value: string | undefined) {
  return value && /^G-[A-Z0-9]{4,30}$/.test(value) ? value : undefined;
}

export function analyticsPage(pathname: string) {
  const path = pathname.split(/[?#]/, 1)[0];
  if (path === "/") {
    return {
      path,
      location: siteConfig.url,
      title: `${siteConfig.name} — Privacy-first developer tools`,
      tool: null,
    };
  }
  const slug = path.startsWith("/tools/") ? path.slice(7) : "";
  if (!Object.hasOwn(analyticsTools, slug)) return null;
  const tool = slug as AnalyticsTool;
  return {
    path: `/tools/${tool}`,
    location: `${siteConfig.url}/tools/${tool}`,
    title: `${analyticsTools[tool].title} — ${siteConfig.name}`,
    tool,
  };
}

export function isAllowedAction(tool: string, action: string) {
  if (!Object.hasOwn(analyticsTools, tool)) return false;
  const actions: readonly string[] =
    analyticsTools[tool as AnalyticsTool].actions;
  return actions.includes(action);
}

export function isAnalyticsHostAllowed(origin: string) {
  return (
    origin === siteConfig.url ||
    /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(origin)
  );
}
