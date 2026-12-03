import { homeTitle } from "@/metadata/seo";
import { siteConfig } from "@/metadata/site";
import { trustPages } from "@/metadata/trust-pages";
import { tools } from "@/tools/registry";
import { test, expect } from "./support/fixtures";

const pages = [
  { path: "/", title: homeTitle, description: siteConfig.description },
  ...tools
    .filter((tool) => tool.availability === "available")
    .map((tool) => ({
      path: `/tools/${tool.slug}`,
      title: `${tool.seoTitle ?? tool.title} — ${siteConfig.name}`,
      description: tool.description,
    })),
  ...Object.values(trustPages).map((page) => ({
    path: page.href,
    title: `${page.label} — ${siteConfig.name}`,
    description: page.description,
  })),
];

for (const entry of pages) {
  test(`${entry.path}: canonical and social metadata remain production-only`, async ({
    page,
  }) => {
    const response = await page.goto(
      `${entry.path}?q=PRIVATE_QUERY#PRIVATE_FRAGMENT`,
    );
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(entry.title);
    const canonical =
      entry.path === "/"
        ? siteConfig.url
        : new URL(entry.path, siteConfig.url).href;
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      canonical,
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      entry.description,
    );
    for (const [selector, value] of [
      ['meta[property="og:url"]', canonical],
      ['meta[property="og:title"]', entry.title],
      ['meta[property="og:description"]', entry.description],
      ['meta[property="og:site_name"]', siteConfig.name],
      ['meta[property="og:image"]', `${siteConfig.url}/social-image`],
      ['meta[name="twitter:card"]', "summary_large_image"],
      ['meta[name="twitter:title"]', entry.title],
      ['meta[name="twitter:description"]', entry.description],
      ['meta[name="twitter:image"]', `${siteConfig.url}/social-image`],
    ]) {
      await expect(page.locator(selector)).toHaveAttribute("content", value);
    }
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]'),
    ).toHaveCount(0);
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(
      0,
    );
    await expect(
      page.getByRole("region", { name: "Analytics preferences" }),
    ).toHaveCount(0);
  });
}

test("sitemap contains exactly fourteen published, reachable production URLs", async ({
  request,
}) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("xml");
  const xml = await response.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => match[1],
  );
  expect(urls.sort()).toEqual(
    pages
      .map((entry) =>
        entry.path === "/"
          ? siteConfig.url
          : new URL(entry.path, siteConfig.url).href,
      )
      .sort(),
  );
  expect(xml).not.toContain("<lastmod>");
  for (const entry of pages)
    expect((await request.get(entry.path)).status()).toBe(200);
});

test("robots allows crawling and advertises only the production sitemap", async ({
  request,
}) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const text = await response.text();
  expect(text).toContain("User-Agent: *");
  expect(text).toContain("Allow: /");
  expect(text).toContain(`Sitemap: ${siteConfig.url}/sitemap.xml`);
  expect(text).not.toContain("127.0.0.1");
});

test("social image is a locally generated 1200 by 630 PNG", async ({
  request,
}, testInfo) => {
  const response = await request.get("/social-image");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");
  const png = await response.body();
  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(png.readUInt32BE(16)).toBe(1200);
  expect(png.readUInt32BE(20)).toBe(630);
  await testInfo.attach("social-image", {
    body: png,
    contentType: "image/png",
  });
});
