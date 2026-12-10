import AxeBuilder from "@axe-core/playwright";

import { siteConfig } from "@/metadata/site";
import { contactConfig } from "@/metadata/contact";
import { trustPages } from "@/metadata/trust-pages";
import { availableTools } from "@/tools/registry";
import { test, expect } from "./support/fixtures";

const pages = Object.values(trustPages);
const externalLinks = new Set([
  siteConfig.links.github,
  siteConfig.links.githubIssues,
  "https://policies.google.com/privacy",
  "https://vercel.com/legal/privacy-notice",
]);

for (const entry of pages) {
  test(`${entry.href}: server-rendered content and real navigation targets`, async ({
    page,
    request,
  }) => {
    const response = await request.get(entry.href);
    expect(response.status()).toBe(200);
    const html = await response.text();
    const heading = html
      .match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]
      .replaceAll("&amp;", "&");
    expect(
      heading,
      "Heading is present in the initial HTML, without JavaScript",
    ).toBe(entry.heading);

    await page.goto(entry.href);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      entry.heading,
    );
    await expect(
      page
        .getByRole("navigation", { name: "Project information" })
        .getByRole("link", { name: entry.label, exact: true }),
    ).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("main").locator("form")).toHaveCount(0);

    const projectLinks = page
      .getByRole("contentinfo")
      .getByRole("navigation", { name: "Project and policies" });
    for (const item of pages) {
      await expect(
        projectLinks.getByRole("link", { name: item.label, exact: true }),
      ).toHaveAttribute("href", item.href);
    }

    const links = await page
      .locator("main a, footer a")
      .evaluateAll((elements) =>
        elements.map((element) => element.getAttribute("href")!),
      );
    const documents = new Map<string, string>([[entry.href, html]]);
    for (const href of new Set(links)) {
      expect(href, "No empty, placeholder or executable links").not.toMatch(
        /^(?:$|#$|javascript:)|example\.(?:com|org)/i,
      );
      if (href.startsWith("mailto:")) {
        expect(contactConfig.email.trim()).not.toBe("");
        expect(href).toBe(`mailto:${contactConfig.email.trim()}`);
        continue;
      }
      const url = new URL(href, page.url());
      if (url.origin !== "http://127.0.0.1:3100") {
        expect(
          externalLinks.has(url.href),
          "Only intentional external policy/repository links",
        ).toBe(true);
        continue;
      }
      if (!documents.has(url.pathname)) {
        const target = await request.get(url.pathname);
        expect(target.status(), `Internal link ${href}`).toBe(200);
        documents.set(url.pathname, await target.text());
      }
      if (url.hash) {
        expect(documents.get(url.pathname), `Anchor target ${href}`).toContain(
          `id="${decodeURIComponent(url.hash.slice(1))}"`,
        );
      }
    }

    const indexLink = page
      .getByRole("navigation", { name: "On this page" })
      .getByRole("link")
      .first();
    const fragment = await indexLink.getAttribute("href");
    await indexLink.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${fragment}$`));
    await expect(page.locator(fragment!)).toBeInViewport();
  });

  for (const width of [320, 1280]) {
    test(`${entry.href}: ${width}px layout and accessibility in both themes`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(entry.href);
      for (const theme of ["dark", "light"]) {
        await page.evaluate(
          (value) => localStorage.setItem("theme", value),
          theme,
        );
        await page.reload();
        await expect(page.locator("html")).toHaveClass(new RegExp(theme));
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          "No horizontal overflow",
        ).toBe(true);
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(
          results.violations.map((item) => ({
            id: item.id,
            nodes: item.nodes.map((node) => node.target),
          })),
        ).toEqual([]);
        if (
          (width === 1280 && theme === "dark") ||
          (width === 320 && theme === "light")
        ) {
          await testInfo.attach(`${entry.href.slice(1)}-${width}-${theme}`, {
            body: await page.screenshot({ fullPage: true }),
            contentType: "image/png",
          });
        }
      }
    });
  }
}

test("footer and project navigation reach all four trust pages", async ({
  page,
}) => {
  await page.goto("/");
  for (const entry of pages) {
    await page
      .getByRole("navigation", { name: "Project and policies" })
      .getByRole("link", { name: entry.label, exact: true })
      .click();
    await expect(page).toHaveURL(entry.href);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      entry.heading,
    );
  }
  await page
    .getByRole("navigation", { name: "Project information" })
    .getByRole("link", { name: "About", exact: true })
    .click();
  await expect(page).toHaveURL("/about");
});

test("About describes and links all nine tools", async ({ page }) => {
  await page.goto("/about");
  const tools = page.getByRole("region", { name: "Nine tools, one workspace" });
  await expect(tools.getByRole("link")).toHaveCount(9);
  for (const tool of availableTools) {
    await expect(
      tools.getByRole("link", { name: tool.title, exact: true }),
    ).toHaveAttribute("href", `/tools/${tool.slug}`);
  }
  await expect(page.getByRole("main")).toContainText("individual developer");
});

test("Contact offers GitHub Issues and only a configured real email, without a form", async ({
  page,
  request,
}) => {
  await page.goto("/contact");
  const main = page.getByRole("main");
  await expect(
    main.getByRole("link", {
      name: "DevUtilsHub GitHub Issues",
      exact: true,
    }),
  ).toHaveAttribute("href", siteConfig.links.githubIssues);
  await expect(main.locator("form, input, textarea")).toHaveCount(0);
  const email = contactConfig.email.trim();
  if (email) {
    await expect(
      main.getByRole("link", { name: email, exact: true }),
    ).toHaveAttribute("href", `mailto:${email}`);
    await expect(main).not.toContainText("Project email contact coming soon.");
  } else {
    await expect(main).toContainText("Project email contact coming soon.");
    await expect(main.locator("a[href^='mailto:']")).toHaveCount(0);
    expect(await main.innerText()).not.toMatch(
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
    );
    const html = await (await request.get("/contact")).text();
    expect(html).toContain("Project email contact coming soon.");
    expect(html).not.toMatch(/mailto:/i);
  }
  expect(await main.innerText()).not.toContain("abc@gmail.com");
  await expect(main).toContainText("not a private support channel");
});

test("Privacy states processing boundaries and withdrawal limitations", async ({
  page,
}) => {
  await page.goto("/privacy");
  const main = page.getByRole("main");
  for (const text of [
    "Tool inputs, outputs, JWTs, copied content and generated values are not intentionally sent as analytics event parameters.",
    "explicit consent",
    "does not reload the page",
    "data already received by Google",
    "Advertising, including Google AdSense, is not currently integrated.",
    "Vercel",
    "ordinary web requests",
  ])
    await expect(main).toContainText(text);
});

test("Terms describe verification, licenses and India without exclusive venue claims", async ({
  page,
}) => {
  await page.goto("/terms");
  const main = page.getByRole("main");
  await expect(main).toContainText("Independently verify important outputs");
  await expect(main).toContainText("applicable rights and license notices");
  await expect(main).toContainText(
    "stated jurisdiction for these terms is India",
  );
  await expect(main).toContainText("mandatory protections");
});
