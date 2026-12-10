import {
  uuidIllustration,
  timestampExamples,
  hashExamples,
  utilityGuides,
  utilitySlugs,
} from "@/features/utility-content/content";
import { MAX_HASH_INPUT_BYTES } from "@/features/hash-generator/lib/hash-generator";
import {
  test,
  expect,
  open,
  click,
  clipboard,
  downloadText,
} from "./support/fixtures";

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;");

for (const slug of utilitySlugs) {
  test(`${slug}: complete worked examples are server-rendered and fit 320px`, async ({
    page,
    request,
  }) => {
    const guide = utilityGuides[slug];
    const response = await request.get(`/tools/${slug}`);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('id="utility-guide-title"');
    for (const example of guide.examples) {
      expect(html).toContain(`<code>${escapeHtml(example.input)}</code>`);
      expect(html).toContain(`<code>${escapeHtml(example.output)}</code>`);
    }
    await page.setViewportSize({ width: 320, height: 900 });
    await open(page, slug);
    await expect(
      page.getByRole("heading", { name: guide.title, exact: true }),
    ).toBeVisible();
    for (const example of guide.examples) {
      const card = page.getByRole("article", {
        name: example.title,
        exact: true,
      });
      await expect(card.locator("pre code").first()).toHaveText(example.input);
      await expect(card.locator("pre code").last()).toHaveText(example.output);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
  });
}

test("UUID walkthrough copies, downloads and replaces a batch without changing quantity early", async ({
  page,
}) => {
  await open(page, "uuid-generator");
  expect(
    await page.evaluate(
      () => isSecureContext && typeof crypto.randomUUID === "function",
    ),
  ).toBe(true);
  const values = page.locator("#tool-workspace ol code");
  await click(page, "10");
  await click(page, "Generate UUIDs");
  await expect(values).toHaveCount(10);
  await click(page, "1");
  await expect(values).toHaveCount(10);
  await click(page, "Generate UUIDs");
  await expect(values).toHaveCount(1);
  const value = (await values.allTextContents())[0];
  expect(value).toMatch(
    /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/,
  );
  await click(page, "Copy UUID 1");
  expect(await clipboard(page)).toBe(value);
  await click(page, "Copy all");
  expect(await clipboard(page)).toBe(value);
  const downloaded = await downloadText(
    page,
    page.getByRole("button", { name: "Download", exact: true }),
  );
  expect(downloaded.filename).toBe("uuids.txt");
  expect(downloaded.text).toBe(value);
  await expect(
    page.getByRole("article", { name: uuidIllustration.title }),
  ).toContainText("Illustrative only");
});

test("Timestamp workspace reproduces each published timestamp input and precision rejection", async ({
  page,
}) => {
  await open(page, "timestamp-converter");
  const workspace = page.getByRole("region", {
    name: "Tool workspace",
    exact: true,
  });
  const precisionFaq = page
    .getByRole("main")
    .locator("details")
    .filter({
      has: page.getByText("How accurate are timestamps?", { exact: true }),
    });
  await precisionFaq.locator("summary").click();
  await expect(precisionFaq).toContainText(
    "numeric parsing can round overly precise decimal input before the precision check",
  );
  await expect(precisionFaq).toContainText(
    "does not guarantee every original digit was preserved",
  );
  await expect(precisionFaq).toContainText("device clock");
  for (const example of timestampExamples) {
    if (example.mode !== "timestamp") continue;
    await click(page, example.unit);
    await page
      .getByLabel("Timestamp value", { exact: true })
      .fill(example.input);
    await click(page, "Convert");
    if (example.outcome === "success") {
      await expect(workspace).toContainText(example.output);
      await click(page, "Copy ISO 8601 (UTC)");
      expect(await clipboard(page)).toBe(example.output);
    } else
      await expect(workspace.getByRole("alert")).toContainText(example.output);
  }
});

for (const zone of ["Asia/Kolkata", "America/New_York"]) {
  test.describe(`Timestamp local examples in ${zone}`, () => {
    test.use({ timezoneId: zone });
    test("UTC/local dates and DST match the published environment", async ({
      page,
    }) => {
      await open(page, "timestamp-converter");
      await click(page, "Date to timestamp");
      for (const example of timestampExamples) {
        if (example.mode !== "date" || example.browserTimezone !== zone)
          continue;
        await click(page, example.timezone === "utc" ? "UTC" : "Local time");
        await page
          .getByLabel("Date and time", { exact: true })
          .fill(example.input);
        await click(page, "Convert");
        const workspace = page.getByRole("region", {
          name: "Tool workspace",
          exact: true,
        });
        if (example.outcome === "error") {
          await expect(workspace.getByRole("alert")).toContainText(
            example.output,
          );
        } else {
          await click(
            page,
            example.resultField === "iso"
              ? "Copy ISO 8601 (UTC)"
              : "Copy Unix seconds",
          );
          expect(await clipboard(page)).toBe(example.output);
        }
      }
    });
  });
}

test("Hash workspace reproduces every published digest and byte count", async ({
  page,
}) => {
  await open(page, "hash-generator");
  for (const example of hashExamples) {
    await click(page, example.algorithm);
    await page.getByLabel("Text to hash").fill(example.input);
    await click(page, "Generate Hash");
    await expect(
      page.getByRole("status", { name: "Generated digest", exact: true }),
    ).toHaveText(example.output);
    await expect(
      page.getByRole("region", { name: "Tool workspace", exact: true }),
    ).toContainText(
      `${Buffer.byteLength(example.input, "utf8")} UTF-8 bytes hashed`,
    );
  }
});

test("Hash uses textarea-normalized newlines rather than original CRLF bytes", async ({
  page,
}) => {
  await open(page, "hash-generator");
  const input = page.getByLabel("Text to hash");
  await input.fill("abc\r\n");
  await expect(input).toHaveValue("abc\n");
  await click(page, "Generate Hash");
  await expect(
    page.getByRole("status", { name: "Generated digest", exact: true }),
  ).toHaveText(hashExamples.find((e) => e.id === "sha256-newline")!.output);
});

test("Hash accepts exactly 5 MiB of multibyte text and rejects one more byte", async ({
  page,
}) => {
  test.setTimeout(60000);
  await open(page, "hash-generator");
  const input = page.getByLabel("Text to hash");
  const text = "\u00e9".repeat(MAX_HASH_INPUT_BYTES / 2);
  await input.fill(text);
  await click(page, "Generate Hash");
  await expect(
    page.getByRole("status", { name: "Generated digest", exact: true }),
  ).toBeVisible();
  const byteCount = await page.evaluate(
    (n) => n.toLocaleString(),
    MAX_HASH_INPUT_BYTES,
  );
  await expect(
    page.getByRole("region", { name: "Tool workspace", exact: true }),
  ).toContainText(`${byteCount} UTF-8 bytes hashed`);
  await input.fill(text + "a");
  await click(page, "Generate Hash");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "5 MiB UTF-8 limit",
  );
  await expect(
    page.getByRole("status", { name: "Generated digest", exact: true }),
  ).not.toBeAttached();
});
