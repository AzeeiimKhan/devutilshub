import { jsonGuides, jsonSlugs } from "@/features/json-content/content";
import { test, expect, open, click } from "./support/fixtures";

for (const slug of jsonSlugs) {
  test(`${slug}: worked examples and guidance are server-rendered and fit mobile`, async ({
    page,
    request,
  }) => {
    const guide = jsonGuides[slug];
    const response = await request.get(`/tools/${slug}`);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('id="json-guide-title"');
    expect(html).toContain('id="worked-examples-title"');
    for (const example of guide.examples) expect(html).toContain(example.title);
    await page.setViewportSize({ width: 320, height: 900 });
    await open(page, slug);
    await expect(
      page.getByRole("heading", { name: guide.title, exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Browser and nesting limits" }),
    ).toContainText(
      "No maximum supported input size or nesting depth is guaranteed",
    );
    for (const example of guide.examples) {
      const card = page.getByRole("article", {
        name: example.title,
        exact: true,
      });
      const blocks = card.locator("pre code");
      await expect(blocks.first()).toHaveText(example.input);
      if (example.secondaryInput !== undefined)
        await expect(blocks.nth(1)).toHaveText(example.secondaryInput);
      await expect(blocks.last()).toHaveText(example.output);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
  });
}

test("Formatter workspace reproduces every visible minification warning", async ({
  page,
}) => {
  await open(page, "json-formatter");
  for (const example of jsonGuides["json-formatter"].examples) {
    await page.getByLabel("JSON input", { exact: true }).fill(example.input);
    await click(page, "Minify");
    await expect(page.getByLabel("JSON output", { exact: true })).toHaveValue(
      example.output,
    );
  }
  await expect(page.getByRole("main")).toContainText(
    "at the original data source",
  );
  await expect(page.getByRole("main")).toContainText("JSON canonicalization");
});

test("Validator workspace accepts primitive and nested roots and rejects the trailing comma", async ({
  page,
}) => {
  await open(page, "json-validator");
  const input = page.getByLabel("JSON to validate");
  await input.fill("null");
  await click(page, "Validate");
  await expect(page.getByRole("main")).toContainText("VALID JSON");
  const result = page
    .getByRole("region", { name: "Tool workspace", exact: true })
    .getByRole("status");
  await expect(result).toContainText("Null");
  await expect(
    result
      .locator("dl > div")
      .filter({ has: page.getByText("Depth", { exact: true }) })
      .locator("dd"),
  ).toHaveText("0");
  await input.fill('{"items":[1,{"ok":true}]}');
  await click(page, "Validate");
  await expect(result).toContainText("Object");
  await expect(
    result
      .locator("dl > div")
      .filter({ has: page.getByText("Depth", { exact: true }) })
      .locator("dd"),
  ).toHaveText("3");
  await expect(
    result
      .locator("dl > div")
      .filter({ has: page.getByText("properties", { exact: true }) })
      .locator("dd"),
  ).toHaveText("1");
  await input.fill('{"items":[1,2,]}');
  await click(page, "Validate");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "INVALID JSON",
  );
});

test("Compare workspace demonstrates parsed equality and directional array differences", async ({
  page,
}) => {
  await open(page, "json-compare");
  const inputA = page.getByLabel("JSON A input");
  const inputB = page.getByLabel("JSON B input");
  const precision = jsonGuides["json-compare"].examples.find(
    (item) => item.id === "parsed-precision",
  )!;
  await inputA.fill(precision.input);
  await inputB.fill(precision.secondaryInput!);
  await click(page, "Compare");
  await expect(
    page.getByRole("heading", { name: "JSON DOCUMENTS ARE IDENTICAL" }),
  ).toBeVisible();
  const insertion = jsonGuides["json-compare"].examples.find(
    (item) => item.id === "array-insertion",
  )!;
  await inputA.fill(insertion.input);
  await inputB.fill(insertion.secondaryInput!);
  await click(page, "Compare");
  const result = page.getByRole("region", { name: "Comparison result" });
  await expect(result.getByText("items[0]", { exact: true })).toBeVisible();
  await expect(result.getByText("items[2]", { exact: true })).toBeVisible();
  await expect(result.locator("li")).toHaveCount(3);
  await expect(
    result
      .locator("dl > div")
      .filter({ has: page.getByText("Changed", { exact: true }) })
      .locator("dd"),
  ).toHaveText("2");
  await expect(
    result
      .locator("dl > div")
      .filter({ has: page.getByText("Added", { exact: true }) })
      .locator("dd"),
  ).toHaveText("1");
  await click(page, "Swap");
  await click(page, "Compare");
  await expect(
    result
      .locator("dl > div")
      .filter({ has: page.getByText("Removed", { exact: true }) })
      .locator("dd"),
  ).toHaveText("1");
  await expect(
    result
      .locator("dl > div")
      .filter({ has: page.getByText("Added", { exact: true }) })
      .locator("dd"),
  ).toHaveText("0");
  await expect(result.getByText("items[2]", { exact: true })).toBeVisible();
});
