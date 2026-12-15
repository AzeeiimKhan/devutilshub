import { test, expect, open, click, clipboard } from "./support/fixtures";

const nested = (depth: number, object = false) =>
  object
    ? '{"x":'.repeat(depth) + "0" + "}".repeat(depth)
    : "[".repeat(depth) + "0" + "]".repeat(depth);

for (const action of ["Format", "Minify"]) {
  test(
    "JSON Formatter: " +
      action +
      " preserves input after depth failure and recovers",
    async ({ page }) => {
      await open(page, "json-formatter");
      const input = page.getByLabel("JSON input", { exact: true });
      const output = page.getByLabel("JSON output", { exact: true });
      await input.fill('{"saved":true}');
      await click(page, action);
      await expect(output).not.toHaveValue("");
      const deep = nested(10_000);
      await input.fill(deep);
      await click(page, action);
      await expect(
        page.locator("#tool-workspace").getByRole("alert"),
      ).toContainText("1,000 nested arrays or objects");
      await expect(input).toHaveValue(deep);
      await expect(output).toHaveValue("");
      await expect(
        page.getByRole("button", { name: "Download", exact: true }),
      ).toBeDisabled();
      await click(page, "Validate");
      await expect(
        page.locator("#tool-workspace").getByRole("status"),
      ).toContainText("Valid JSON");
      await input.fill('{"saved":true}');
      await click(page, action);
      await expect(output).toHaveValue(
        action === "Minify" ? '{"saved":true}' : '{\n  "saved": true\n}',
      );
    },
  );
}

test("JSON Validator: mobile depth failure is distinct from syntax and preserves input", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "json-validator");
  const input = page.getByLabel("JSON to validate");
  const deep = nested(1_001);
  await input.fill(deep);
  await click(page, "Validate");
  const alert = page.locator("#tool-workspace").getByRole("alert");
  await expect(alert).toContainText("JSON NOT PROCESSED");
  await expect(alert).toContainText("not a JSON syntax verdict");
  await expect(input).toHaveValue(deep);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await input.fill('{"ok":true}');
  await click(page, "Validate");
  await expect(
    page.locator("#tool-workspace").getByRole("status"),
  ).toContainText("VALID JSON");
});

for (const object of [false, true]) {
  test(
    "JSON tools: supported depth boundary works in Chromium including comparison render/copy, object=" +
      object,
    async ({ page }) => {
      const input = nested(1_000, object);
      await open(page, "json-formatter");
      await page.getByLabel("JSON input", { exact: true }).fill(input);
      await click(page, "Format");
      await expect(page.getByLabel("JSON output", { exact: true })).toHaveValue(
        JSON.stringify(JSON.parse(input), null, 2),
      );
      await open(page, "json-validator");
      await page.getByLabel("JSON to validate").fill(input);
      await click(page, "Validate");
      await expect(
        page.locator("#tool-workspace").getByRole("status"),
      ).toContainText("VALID JSON");
      await open(page, "json-compare");
      await page.getByLabel("JSON A input").fill("null");
      await page.getByLabel("JSON B input").fill(input);
      await click(page, "Compare");
      await expect(
        page.getByRole("region", { name: "Comparison result", exact: true }),
      ).toContainText(input);
      await click(page, "Copy result");
      expect(await clipboard(page)).toContain(input);
      await page.getByLabel("JSON A input").fill(input);
      await click(page, "Compare");
      await expect(page.locator("#comparison-result-title")).toContainText(
        "IDENTICAL",
      );
    },
  );
}

test("JSON Compare: deep subtrees fail safely with correct per-input diagnostics", async ({
  page,
}) => {
  await open(page, "json-compare");
  const a = page.getByLabel("JSON A input");
  const b = page.getByLabel("JSON B input");
  const deep = '{"added":' + nested(10_000) + "}";
  for (const [before, after] of [
    ["{}", deep],
    [deep, "{}"],
    [deep, "{"],
  ]) {
    await a.fill(before);
    await b.fill(after);
    await click(page, "Compare");
    await expect(page.locator("#comparison-result-title")).toHaveText(
      "JSON could not be compared",
    );
    await expect(a).toHaveValue(before);
    await expect(b).toHaveValue(after);
    await click(page, "Copy result");
    expect(await clipboard(page)).toContain("NOT PROCESSED");
    if (after === "{")
      expect(await clipboard(page)).toContain("JSON B: INVALID");
  }
  await a.fill('{"n":1}');
  await b.fill('{"n":2}');
  await click(page, "Compare");
  await expect(
    page.getByRole("region", { name: "Comparison result", exact: true }),
  ).toContainText("Changed");
});

for (const unit of ["seconds", "milliseconds"]) {
  test(
    "Timestamp: rejects unrepresentable " +
      unit +
      " without rounding and recovers",
    async ({ page }) => {
      await open(page, "timestamp-converter");
      await click(page, unit);
      const input = page.getByLabel("Timestamp value", { exact: true });
      const values =
        unit === "seconds"
          ? ["1704067200.1230001", "-1704067200.1230001", "1e-999"]
          : ["1704067200123.0001", "8640000000000000.1", "-8640000000000000.1"];
      for (const value of values) {
        await input.fill(value);
        await click(page, "Convert");
        await expect(
          page.locator("#tool-workspace").getByRole("alert"),
        ).toContainText("more precise than one millisecond");
        await expect(input).toHaveValue(value);
        await expect(page.locator("#tool-workspace output")).toHaveCount(0);
      }
      await input.fill(
        unit === "seconds" ? "1704067200.123000" : "1704067200123.000",
      );
      await click(page, "Convert");
      await click(page, "Copy ISO 8601 (UTC)");
      expect(await clipboard(page)).toBe("2024-01-01T00:00:00.123Z");
    },
  );
}

test("Timestamp: scientific notation and Date boundaries preserve exact milliseconds", async ({
  page,
}) => {
  await open(page, "timestamp-converter");
  const input = page.getByLabel("Timestamp value", { exact: true });
  for (const [value, expected] of [
    ["-1.001e0", "1969-12-31T23:59:58.999Z"],
    ["-8640000000000", "-271821-04-20T00:00:00.000Z"],
    ["8639999999999.999", "+275760-09-12T23:59:59.999Z"],
  ]) {
    await input.fill(value);
    await click(page, "Convert");
    await click(page, "Copy ISO 8601 (UTC)");
    expect(await clipboard(page)).toBe(expected);
  }
});
