import assert from "node:assert/strict";
import { test } from "node:test";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import {
  analyticsPage,
  analyticsTools,
  isAllowedAction,
  isAnalyticsHostAllowed,
  measurementId,
} from "@/lib/analytics-policy";
import {
  absoluteUrl,
  homeTitle,
  isNonProductionDeployment,
  pageMetadata,
} from "@/metadata/seo";
import { siteConfig } from "@/metadata/site";
import { trustPages } from "@/metadata/trust-pages";
import nextConfig from "@/next.config";
import { tools } from "@/tools/registry";

const published = tools.filter((tool) => tool.availability === "available");

test("sitemap contains exactly the published canonical pages without invented dates", () => {
  const entries = sitemap();
  assert.deepEqual(entries, [
    { url: siteConfig.url },
    ...published.map((tool) => ({
      url: `${siteConfig.url}/tools/${tool.slug}`,
    })),
    ...Object.values(trustPages).map((page) => ({
      url: `${siteConfig.url}${page.href}`,
    })),
  ]);
  assert.equal(new Set(entries.map((entry) => entry.url)).size, entries.length);
});

test("robots permits crawling and references only the production sitemap", () => {
  assert.deepEqual(robots(), {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  });
});

for (const tool of published) {
  test(`${tool.slug}: metadata and analytics use the same static public identity`, () => {
    const path = `/tools/${tool.slug}`;
    const title = `${tool.seoTitle ?? tool.title} — ${siteConfig.name}`;
    const metadata = pageMetadata(title, tool.description, path);
    assert.deepEqual(metadata.title, { absolute: title });
    assert.equal(metadata.description, tool.description);
    assert.equal(metadata.alternates?.canonical, absoluteUrl(path));
    assert.equal(metadata.openGraph?.title, title);
    assert.equal(metadata.openGraph?.url, absoluteUrl(path));
    assert.equal(metadata.twitter?.title, title);
    assert.deepEqual(analyticsPage(`${path}?token=private#private`), {
      path,
      location: absoluteUrl(path),
      title,
      tool: tool.slug,
    });
  });
}

test("homepage has its own canonical and static analytics title", () => {
  assert.equal(
    pageMetadata(homeTitle, siteConfig.description, "/").alternates?.canonical,
    siteConfig.url,
  );
  assert.equal(analyticsPage("/?q=private#private")?.title, homeTitle);
});

test("analytics tool allowlist stays aligned with published routes", () => {
  assert.deepEqual(
    Object.keys(analyticsTools).sort(),
    published.map((tool) => tool.slug).sort(),
  );
});

for (const path of [
  ...Object.values(trustPages).map((page) => page.href),
  "/private-secret",
  "/tools/private-jwt",
  "/tools/base64/private",
  "/tools/__proto__",
  "/tools/constructor",
  "https://other.example/tools/base64",
]) {
  test(`unknown route is excluded from analytics: ${path}`, () => {
    assert.equal(analyticsPage(path), null);
  });
}

test("actions accept only known tool/action combinations, with no free-text fallback", () => {
  assert.ok(isAllowedAction("json-formatter", "format"));
  assert.ok(isAllowedAction("base64", "decode"));
  assert.ok(!isAllowedAction("json-formatter", "secret-user-input"));
  assert.ok(!isAllowedAction("base64", "generate"));
  assert.ok(!isAllowedAction("__proto__", "encode"));
  assert.ok(!isAllowedAction("jwt-decoder", "copy:private-token"));
});

test("missing, malformed, or executable measurement IDs disable analytics", () => {
  for (const id of [
    undefined,
    "",
    "G-",
    " G-STAGE1TEST",
    "G-<script>",
    "https://evil.example",
    "G-STAGE1TEST?secret=1",
  ]) {
    assert.equal(measurementId(id), undefined);
  }
  assert.equal(measurementId("G-STAGE1TEST"), "G-STAGE1TEST");
});

test("only the production origin and explicit local development can load analytics", () => {
  assert.ok(isAnalyticsHostAllowed(siteConfig.url));
  assert.ok(isAnalyticsHostAllowed("http://127.0.0.1:3100"));
  assert.ok(!isAnalyticsHostAllowed("https://devutilshub-preview.vercel.app"));
  assert.ok(!isAnalyticsHostAllowed(`${siteConfig.url}.evil.example`));
});

test("preview/custom environments are noindex while production is indexable", async () => {
  const previous = process.env.VERCEL_ENV;
  try {
    for (const environment of [
      "production",
      "preview",
      "development",
      "staging",
    ]) {
      process.env.VERCEL_ENV = environment;
      const nonProduction = environment !== "production";
      assert.equal(isNonProductionDeployment(environment), nonProduction);
      assert.deepEqual(
        await nextConfig.headers?.(),
        nonProduction
          ? [
              {
                source: "/:path*",
                headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
              },
            ]
          : [],
      );
    }
  } finally {
    if (previous === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = previous;
  }
});
