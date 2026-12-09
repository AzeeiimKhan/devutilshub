import {
  base64Examples,
  urlExamples,
  jwtExamples,
  encodingJwtGuides,
  encodingJwtSlugs,
} from "@/features/encoding-jwt-content/content";
import { jwtRejections } from "../fixtures/encoding-jwt";
import {
  test,
  expect,
  open,
  click,
  clipboard,
  downloadText,
} from "./support/fixtures";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;");
}

for (const slug of encodingJwtSlugs) {
  test(`${slug}: complete worked examples are server-rendered and fit mobile`, async ({
    page,
    request,
  }) => {
    const guide = encodingJwtGuides[slug];
    const response = await request.get(`/tools/${slug}`);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('id="encoding-jwt-guide-title"');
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

for (const [slug, examples, inputLabel, outputLabel] of [
  [
    "base64",
    base64Examples,
    /^(Plain text input|Base64 input)$/,
    /^(Base64 output|Decoded text output)$/,
  ],
  [
    "url-encode-decode",
    urlExamples,
    /^(URL component text input|Percent-encoded text input)$/,
    /^(Percent-encoded output|Decoded text output)$/,
  ],
] as const) {
  test(`${slug}: workspace reproduces all published outputs and rejections`, async ({
    page,
  }) => {
    await open(page, slug);
    for (const example of examples) {
      await page.getByLabel(inputLabel).fill(example.input);
      await click(page, example.mode === "encode" ? "Encode" : "Decode");
      if (example.outcome === "success") {
        await expect(page.getByLabel(outputLabel)).toHaveValue(example.output);
      } else {
        await expect(page.getByRole("main").getByRole("alert")).toContainText(
          example.output,
        );
        await expect(page.getByLabel(outputLabel)).toHaveValue("");
      }
    }
  });
}

test("Base64 workspace ignores decode whitespace and emits padded standard output", async ({
  page,
}) => {
  await open(page, "base64");
  await page
    .getByLabel("Plain text input", { exact: true })
    .fill(" S G\nVs\tbG8=\r ");
  await click(page, "Decode");
  await expect(
    page.getByLabel("Decoded text output", { exact: true }),
  ).toHaveValue("Hello");
  await page.getByLabel("Base64 input", { exact: true }).fill("Hello");
  await click(page, "Encode");
  await expect(page.getByLabel("Base64 output", { exact: true })).toHaveValue(
    "SGVsbG8=",
  );
});

test("JWT workspace exposes time claims without verifying the signature and links to timestamps", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-01-01T00:00:00Z"));
  await open(page, "jwt-decoder");
  await page.getByLabel("JWT token input").fill(jwtExamples[0].input);
  await click(page, "Decode");
  const claims = page.getByRole("region", {
    name: "Claims / time information",
  });
  await expect(claims).toContainText("iat: 1700000000");
  await expect(claims).toContainText("exp: 4102444800");
  await expect(claims).toContainText("not authentication decisions");
  await expect(page.getByRole("main")).toContainText(
    "Decoding a JWT does not verify its signature.",
  );
  const downloaded = JSON.parse(
    (
      await downloadText(
        page,
        page.getByRole("button", { name: "Download", exact: true }),
      )
    ).text,
  );
  expect(downloaded.claims.iat.date).toBe("2023-11-14T22:13:20.000Z");
  expect(downloaded.claims.exp.date).toBe("2100-01-01T00:00:00.000Z");
  expect(downloaded.signatureVerified).toBe(false);
  const link = page.getByRole("link", { name: /Timestamp Converter/ }).first();
  await expect(link).toHaveAttribute("href", "/tools/timestamp-converter");
  await link.click();
  await expect(page).toHaveURL(/\/tools\/timestamp-converter$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Timestamp Converter",
  );
});

test("JWT string dates remain visible without time cards", async ({ page }) => {
  await open(page, "jwt-decoder");
  await page.getByLabel("JWT token input").fill(jwtExamples[1].input);
  await click(page, "Decode");
  await click(page, "Copy Payload");
  expect(JSON.parse(await clipboard(page))).toEqual({
    iat: "1700000000",
    exp: "4102444800",
  });
  await expect(
    page.getByRole("region", { name: "Claims / time information" }),
  ).toContainText("No numeric iat, exp, or nbf claims were found");
});

test("JWT workspace rejects every documented unsupported input shape", async ({
  page,
}) => {
  await open(page, "jwt-decoder");
  for (const example of jwtRejections) {
    await page.getByLabel("JWT token input").fill(example.input);
    await click(page, "Decode");
    await expect(page.getByRole("main").getByRole("alert")).toContainText(
      example.error,
    );
    await expect(
      page.getByRole("button", { name: "Download", exact: true }),
    ).toBeDisabled();
  }
});
