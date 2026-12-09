import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";

import { analyticsConsentKey } from "@/lib/analytics";
import { analyticsDeniedSessionKey } from "@/lib/analytics-consent";
import { siteConfig } from "@/metadata/site";
import { createResult } from "../e2e/support/fixtures";

const fixtureId = "G-STAGE1TEST";
const tagUrl = `https://www.googletagmanager.com/gtag/js?id=${fixtureId}`;
const collectUrl = "https://www.google-analytics.com/g/collect";
type RecordedEvent = { name: string; params: Record<string, unknown> };
type MockTraffic = {
  scripts: string[];
  events: RecordedEvent[];
  delayTag?: Promise<void>;
};

// This stub tests our commands, not Google's implementation. No real Google
// code or collection endpoint is reached; everything else external is rejected.
const tagStub = `
  const defaults = {};
  const consume = (args) => {
    const command = Array.from(args);
    if (command[0] === "set") Object.assign(defaults, command[1]);
    // Model the live SDK startup regression: scoped config arrives too late.
    if (command[0] === "js" && defaults.send_page_view !== false && !window["ga-disable-${fixtureId}"]) {
      fetch("${collectUrl}", { method: "POST", body: JSON.stringify(["event", "page_view", { send_to: "${fixtureId}", page_location: location.href }]) });
    }
    if (command[0] === 'event' && !window['ga-disable-${fixtureId}']) {
      fetch('${collectUrl}', { method: 'POST', body: JSON.stringify(command) });
    }
  };
  window.dataLayer.forEach(consume);
  const originalPush = window.dataLayer.push.bind(window.dataLayer);
  window.dataLayer.push = function(args) { consume(args); return originalPush(args); };
  window.__analyticsTestTagLoaded = true;
`;

const test = base.extend<{ traffic: MockTraffic }>({
  traffic: [
    async ({ page, context }, use) => {
      const traffic: MockTraffic = { scripts: [], events: [] };
      const unexpected: string[] = [];
      const errors: string[] = [];
      const observeErrors = (observed: Page) => {
        observed.on("pageerror", (error) => errors.push(error.message));
        observed.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
      };
      observeErrors(page);
      context.on("page", observeErrors);
      await context.route("**/*", async (route) => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin === "http://127.0.0.1:3100" && !request.postData())
          return route.continue();
        if (url.href === tagUrl && request.method() === "GET") {
          traffic.scripts.push(url.href);
          expect(request.headers().referer).toBeUndefined();
          await traffic.delayTag;
          return route.fulfill({
            contentType: "application/javascript",
            body: tagStub,
          });
        }
        if (url.href === collectUrl && request.method() === "POST") {
          const [kind, name, params] = JSON.parse(request.postData() ?? "[]");
          expect(kind).toBe("event");
          traffic.events.push({ name, params });
          return route.fulfill({
            status: 204,
            headers: { "access-control-allow-origin": "*" },
          });
        }
        unexpected.push(request.url());
        return route.abort("blockedbyclient");
      });
      await use(traffic);
      expect(
        unexpected,
        "No external request outside the exact mocked endpoints",
      ).toEqual([]);
      expect(errors, "Browser errors in mocked analytics tests").toEqual([]);
    },
    { auto: true },
  ],
});

test("no tag, cookies or events before consent; rejection persists", async ({
  page,
  context,
  traffic,
}) => {
  await page.goto("/tools/json-formatter?token=PRIVATE#PRIVATE");
  await createResult(page, "json-formatter");
  expect(traffic).toEqual({ scripts: [], events: [] });
  expect(
    (await context.cookies()).filter((cookie) =>
      cookie.name.startsWith("duh_ga"),
    ),
  ).toEqual([]);
  await page
    .getByRole("button", { name: "Reject analytics", exact: true })
    .click();
  await expect(
    page.getByText("Analytics disabled.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Analytics disabled.", { exact: true }),
  ).toBeVisible();
  expect(traffic).toEqual({ scripts: [], events: [] });
});

test("consent sends clean, deduplicated page views and only static tool actions", async ({
  page,
  traffic,
}) => {
  const secret = "PRIVATE_INPUT_JWT_RESULT_SEARCH_84721";
  await page.goto(
    `/tools/json-formatter?token=${secret}&utm_source=${secret}#${secret}`,
  );
  await page
    .getByLabel("JSON input", { exact: true })
    .fill(JSON.stringify({ secret }));
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await expect.poll(() => traffic.events.length).toBe(2);
  await page.getByRole("button", { name: "Format", exact: true }).click();
  await expect.poll(() => traffic.events.length).toBe(3);
  await page.getByRole("button", { name: "Copy", exact: true }).first().click();
  await page.evaluate(
    (value) =>
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?q=${value}#${value}`,
      ),
    secret,
  );
  expect(
    traffic.events.filter((event) => event.name === "page_view"),
  ).toHaveLength(1);
  const commands = await page.evaluate(() =>
    (window.dataLayer ?? []).map((entry) => Array.from(entry)),
  );
  const config = commands.find((command) => command[0] === "config");
  expect(config?.[2]).toMatchObject({
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: `${siteConfig.url}/tools/json-formatter`,
    page_referrer: "",
  });
  expect(commands.filter((command) => command[0] === "consent")).toEqual([
    [
      "consent",
      "default",
      {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      },
    ],
    [
      "consent",
      "update",
      {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      },
    ],
  ]);
  expect(JSON.stringify(commands)).not.toContain(secret);
  await page
    .getByRole("link", { name: "DevUtilsHub home", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL("/");
  await expect
    .poll(
      () => traffic.events.filter((event) => event.name === "page_view").length,
    )
    .toBe(2);
  expect(traffic.scripts).toHaveLength(1);
  expect(JSON.stringify(traffic)).not.toContain(secret);
  expect(traffic.events.map((event) => event.name)).toEqual([
    "page_view",
    "tool_opened",
    "tool_action",
    "page_view",
  ]);
});

for (const [slug, action] of [
  ["json-formatter", "format"],
  ["json-validator", "validate"],
  ["json-compare", "compare"],
  ["base64", "encode"],
  ["url-encode-decode", "encode"],
  ["jwt-decoder", "decode"],
  ["uuid-generator", "generate"],
  ["timestamp-converter", "convert"],
  ["hash-generator", "generate"],
]) {
  test(`${slug}: actions contain only allowlisted static parameters`, async ({
    page,
    traffic,
  }) => {
    await page.goto(`/tools/${slug}`);
    await page
      .getByRole("button", { name: "Allow analytics", exact: true })
      .click();
    await expect.poll(() => traffic.events.length).toBe(2);
    await createResult(page, slug);
    await expect.poll(() => traffic.events.length).toBe(3);
    expect(traffic.events[2]).toEqual({
      name: "tool_action",
      params: {
        send_to: fixtureId,
        page_location: `${siteConfig.url}/tools/${slug}`,
        page_title: traffic.events[0].params.page_title,
        page_referrer: "",
        tool_name: slug,
        action,
      },
    });
    expect(
      traffic.events.filter((event) => event.name === "tool_opened"),
    ).toHaveLength(1);
  });
}

test("withdrawal clears analytics cookies and stops the tag without reload", async ({
  page,
  context,
  traffic,
}) => {
  await page.goto("/tools/json-formatter");
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await expect.poll(() => traffic.events.length).toBe(2);
  await createResult(page, "json-formatter");
  await expect.poll(() => traffic.events.length).toBe(3);
  const inputBefore = await page
    .getByLabel("JSON input", { exact: true })
    .inputValue();
  const outputBefore = await page
    .getByLabel("JSON output", { exact: true })
    .inputValue();
  let navigations = 0;
  page.on("framenavigated", (frame) => {
    if (frame === page.mainFrame()) navigations++;
  });
  await context.addCookies([
    {
      name: "duh_ga",
      value: "synthetic",
      url: "http://127.0.0.1:3100",
    },
  ]);
  await page
    .getByRole("button", { name: "Analytics preferences", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reject analytics", exact: true })
    .click();
  await expect(
    page.getByText("Analytics disabled.", { exact: true }),
  ).toBeVisible();
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
  expect(navigations).toBe(0);
  await expect(page.getByLabel("JSON input", { exact: true })).toHaveValue(
    inputBefore,
  );
  await expect(page.getByLabel("JSON output", { exact: true })).toHaveValue(
    outputBefore,
  );
  await createResult(page, "json-formatter");
  expect(traffic.scripts).toHaveLength(1);
  expect(traffic.events).toHaveLength(3);
  expect(
    (await context.cookies()).filter((cookie) =>
      cookie.name.startsWith("duh_ga"),
    ),
  ).toEqual([]);
});

test("failed rejection writes cannot restore an old readable grant after reload", async ({
  page,
  traffic,
}) => {
  await page.addInitScript(
    ({ key }) => {
      const setItem = Storage.prototype.setItem;
      const removeItem = Storage.prototype.removeItem;
      if (!sessionStorage.getItem("test.seeded")) {
        localStorage.setItem(key, "granted");
        sessionStorage.setItem("test.seeded", "1");
      }
      Storage.prototype.setItem = function (name, value) {
        if (
          this === localStorage &&
          sessionStorage.getItem("test.block-writes")
        )
          throw new DOMException("Blocked write", "QuotaExceededError");
        return setItem.call(this, name, value);
      };
      Storage.prototype.removeItem = function (name) {
        if (
          this === localStorage &&
          sessionStorage.getItem("test.block-writes")
        )
          throw new DOMException("Blocked removal", "SecurityError");
        return removeItem.call(this, name);
      };
    },
    { key: analyticsConsentKey },
  );
  await page.goto("/tools/json-formatter");
  await expect.poll(() => traffic.events.length).toBe(2);
  await page
    .getByLabel("JSON input", { exact: true })
    .fill('{"unsaved":"keep"}');
  await page.evaluate(() => sessionStorage.setItem("test.block-writes", "1"));
  await page
    .getByRole("button", { name: "Analytics preferences", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reject analytics", exact: true })
    .click();
  await expect(
    page.getByText("Analytics disabled.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("JSON input", { exact: true })).toHaveValue(
    '{"unsaved":"keep"}',
  );
  expect(
    await page.evaluate(
      (key) => localStorage.getItem(key),
      analyticsConsentKey,
    ),
  ).toBe("granted");
  expect(
    await page.evaluate(
      (key) => sessionStorage.getItem(key),
      analyticsDeniedSessionKey,
    ),
  ).toBe("denied");
  await page.evaluate((key) => {
    sessionStorage.removeItem("test.block-writes");
    window.dispatchEvent(
      new StorageEvent("storage", {
        key,
        oldValue: "denied",
        newValue: "granted",
        storageArea: localStorage,
      }),
    );
  }, analyticsConsentKey);
  await expect(
    page.getByText("Analytics disabled.", { exact: true }),
  ).toBeVisible();
  expect(traffic.events).toHaveLength(2);
  await page.evaluate(() => sessionStorage.setItem("test.block-writes", "1"));
  for (const recoverStorage of [false, true]) {
    if (recoverStorage)
      await page.evaluate(() => sessionStorage.removeItem("test.block-writes"));
    await page.reload();
    await expect(
      page.getByText("Analytics disabled.", { exact: true }),
    ).toBeVisible();
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(
      0,
    );
    await createResult(page, "json-formatter");
    expect(traffic.events).toHaveLength(2);
    expect(traffic.scripts).toHaveLength(1);
  }
});

test("cross-tab withdrawal preserves both workspaces and a fresh grant resumes cleanly", async ({
  page,
  context,
  traffic,
}) => {
  await page.goto("/tools/json-formatter");
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await createResult(page, "json-formatter");
  await expect.poll(() => traffic.events.length).toBe(3);
  const peer = await context.newPage();
  await peer.goto("/tools/base64");
  await expect.poll(() => traffic.events.length).toBe(5);
  await createResult(peer, "base64");
  await expect.poll(() => traffic.events.length).toBe(6);
  const controls = [
    page.getByLabel("JSON input", { exact: true }),
    page.getByLabel("JSON output", { exact: true }),
    peer.getByLabel("Plain text input", { exact: true }),
    peer.getByLabel("Base64 output", { exact: true }),
  ];
  const values = await Promise.all(
    controls.map((control) => control.inputValue()),
  );
  let navigations = 0;
  for (const tab of [page, peer])
    tab.on("framenavigated", (frame) => {
      if (frame === tab.mainFrame()) navigations++;
    });
  await context.addCookies([
    { name: "duh_ga", value: "synthetic", url: "http://127.0.0.1:3100" },
  ]);
  await page
    .getByRole("button", { name: "Analytics preferences", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reject analytics", exact: true })
    .click();
  for (const tab of [page, peer]) {
    await expect(
      tab.getByText("Analytics disabled.", { exact: true }),
    ).toBeVisible();
    expect(
      await tab.evaluate(
        () =>
          (window as unknown as Record<string, unknown>)[
            "ga-disable-G-STAGE1TEST"
          ],
      ),
    ).toBe(true);
    const commands = await tab.evaluate(() =>
      (window.dataLayer ?? []).map((command) => Array.from(command)),
    );
    expect(commands).toEqual([
      [
        "consent",
        "update",
        {
          analytics_storage: "denied",
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
        },
      ],
    ]);
  }
  expect(navigations).toBe(0);
  for (let i = 0; i < controls.length; i++)
    await expect(controls[i]).toHaveValue(values[i]);
  expect(
    (await context.cookies()).filter((cookie) =>
      cookie.name.startsWith("duh_ga"),
    ),
  ).toEqual([]);
  await page.getByRole("button", { name: "Format", exact: true }).click();
  await peer.getByRole("button", { name: "Encode", exact: true }).click();
  expect(traffic.events).toHaveLength(6);
  await page
    .getByRole("button", { name: "Analytics preferences", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await expect(
    peer.getByText("Analytics enabled.", { exact: true }),
  ).toBeVisible();
  await expect.poll(() => traffic.events.length).toBe(10);
  expect(
    traffic.events
      .slice(6)
      .map((event) => event.name)
      .sort(),
  ).toEqual(["page_view", "page_view", "tool_opened", "tool_opened"]);
  expect(traffic.scripts).toHaveLength(2);
  expect(navigations).toBe(0);
  for (let i = 0; i < controls.length; i++)
    await expect(controls[i]).toHaveValue(values[i]);
  await peer.close();
});

test("a late SDK cannot replay grants or tool actions queued before withdrawal", async ({
  page,
  traffic,
}) => {
  let release!: () => void;
  traffic.delayTag = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.goto("/tools/json-formatter");
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await expect.poll(() => traffic.scripts.length).toBe(1);
  await createResult(page, "json-formatter");
  expect(traffic.events).toEqual([]);
  await page
    .getByRole("button", { name: "Analytics preferences", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reject analytics", exact: true })
    .click();
  expect(
    await page.evaluate(() =>
      (window.dataLayer ?? []).map((command) => Array.from(command)),
    ),
  ).toEqual([
    [
      "consent",
      "update",
      {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      },
    ],
  ]);
  release();
  await page.waitForFunction(
    () =>
      (window as unknown as Record<string, unknown>)
        .__analyticsTestTagLoaded === true,
  );
  expect(traffic.events).toEqual([]);
  await expect(page.getByLabel("JSON input", { exact: true })).toHaveValue(
    '{"a":1}',
  );
});

test("rapid regrant reuses an in-flight SDK without replaying withdrawn actions", async ({
  page,
  traffic,
}) => {
  let release!: () => void;
  traffic.delayTag = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.goto("/tools/base64");
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await expect.poll(() => traffic.scripts.length).toBe(1);
  await createResult(page, "base64");
  await page
    .getByRole("button", { name: "Analytics preferences", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reject analytics", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Analytics preferences", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  release();
  await page.waitForFunction(
    () =>
      (window as unknown as Record<string, unknown>)
        .__analyticsTestTagLoaded === true,
  );
  await expect.poll(() => traffic.events.length).toBe(2);
  expect(traffic.events.map((event) => event.name)).toEqual([
    "page_view",
    "tool_opened",
  ]);
  await createResult(page, "base64");
  await expect.poll(() => traffic.events.length).toBe(3);
  expect(traffic.events[2].name).toBe("tool_action");
  expect(traffic.scripts).toHaveLength(1);
});

for (const savedGrant of [false, true]) {
  test(`throwing initialization stays isolated (saved grant: ${savedGrant})`, async ({
    page,
    context,
    traffic,
  }) => {
    await page.addInitScript(
      ({ key, savedGrant }) => {
        if (savedGrant) localStorage.setItem(key, "granted");
        window.gtag = () => {
          throw new Error("Synthetic initialization failure");
        };
      },
      { key: analyticsConsentKey, savedGrant },
    );
    await page.goto("/tools/base64");
    if (!savedGrant)
      await page
        .getByRole("button", { name: "Allow analytics", exact: true })
        .click();
    await createResult(page, "base64");
    await expect(
      page.getByLabel("Base64 output", { exact: true }),
    ).not.toHaveValue("");
    expect(traffic.events).toEqual([]);
    expect(traffic.scripts).toEqual([]);
    expect(
      await page.evaluate(
        () =>
          (window as unknown as Record<string, unknown>)[
            "ga-disable-G-STAGE1TEST"
          ],
      ),
    ).toBe(true);
    // A recovered runtime must still observe revocation from another tab.
    await page.evaluate(() => {
      delete window.gtag;
    });
    await page
      .getByRole("button", { name: "Analytics preferences", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Allow analytics", exact: true })
      .click();
    await expect.poll(() => traffic.events.length).toBe(2);
    const peer = await context.newPage();
    await peer.goto("/tools/base64");
    await expect.poll(() => traffic.events.length).toBe(4);
    await peer
      .getByRole("button", { name: "Analytics preferences", exact: true })
      .click();
    await peer
      .getByRole("button", { name: "Reject analytics", exact: true })
      .click();
    await expect(
      page.getByText("Analytics disabled.", { exact: true }),
    ).toBeVisible();
    await createResult(page, "base64");
    expect(traffic.events).toHaveLength(4);
    await peer.close();
  });
}

test("throwing navigation tracking cannot disrupt client routing or tools", async ({
  page,
  traffic,
}) => {
  await page.goto("/tools/base64");
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await expect.poll(() => traffic.events.length).toBe(2);
  await page.evaluate(() => {
    window.gtag = () => {
      throw new Error("Synthetic navigation failure");
    };
  });
  await page
    .getByRole("link", { name: "DevUtilsHub home", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.locator('a[href="/tools/json-formatter"]').first().click();
  await expect(page).toHaveURL("/tools/json-formatter");
  await createResult(page, "json-formatter");
  await expect(page.getByLabel("JSON output", { exact: true })).not.toHaveValue(
    "",
  );
  expect(traffic.events).toHaveLength(2);
});

test("a throwing SDK cannot prevent rejection persistence or cookie cleanup", async ({
  page,
  context,
  traffic,
}) => {
  await page.goto("/tools/base64");
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await expect.poll(() => traffic.events.length).toBe(2);
  await context.addCookies([
    { name: "duh_ga", value: "synthetic", url: "http://127.0.0.1:3100" },
  ]);
  await page.evaluate(() => {
    window.gtag = () => {
      throw new Error("Synthetic withdrawal failure");
    };
  });
  await page
    .getByRole("button", { name: "Analytics preferences", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reject analytics", exact: true })
    .click();
  await expect(
    page.getByText("Analytics disabled.", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      (key) => localStorage.getItem(key),
      analyticsConsentKey,
    ),
  ).toBe("denied");
  expect(
    (await context.cookies()).filter((cookie) =>
      cookie.name.startsWith("duh_ga"),
    ),
  ).toEqual([]);
  await createResult(page, "base64");
  expect(traffic.events).toHaveLength(2);
});

test("a saved grant applies on subsequent loads without replaying earlier actions", async ({
  page,
  traffic,
}) => {
  await page.addInitScript(
    (key) => localStorage.setItem(key, "granted"),
    analyticsConsentKey,
  );
  await page.goto("/tools/base64?text=PRIVATE#PRIVATE");
  await expect.poll(() => traffic.events.length).toBe(2);
  expect(traffic.events.map((event) => event.name)).toEqual([
    "page_view",
    "tool_opened",
  ]);
  expect(JSON.stringify(traffic)).not.toContain("PRIVATE");
});

test("blocked preference storage does not break tools or infer consent", async ({
  page,
  traffic,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
    Storage.prototype.setItem = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
  });
  await page.goto("/tools/base64");
  await createResult(page, "base64");
  expect(traffic).toEqual({ scripts: [], events: [] });
  await page
    .getByRole("button", { name: "Reject analytics", exact: true })
    .click();
  await expect(
    page.getByText("Analytics disabled.", { exact: true }),
  ).toBeVisible();
});

test("a blocked Google script leaves every tool usable", async ({
  page,
  traffic,
}) => {
  await page.route(tagUrl, (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: "/* blocked by privacy software */",
    }),
  );
  await page.goto("/tools/base64");
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await createResult(page, "base64");
  expect(traffic.events).toEqual([]);
});

test("a failing analytics runtime cannot interrupt local tool processing", async ({
  page,
  traffic,
}) => {
  await page.goto("/tools/base64");
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await expect.poll(() => traffic.events.length).toBe(2);
  await page.evaluate(() => {
    window.gtag = () => {
      throw new Error("Synthetic analytics failure");
    };
  });
  await createResult(page, "base64");
  await expect(
    page.getByLabel("Base64 output", { exact: true }),
  ).not.toHaveValue("");
  expect(traffic.events).toHaveLength(2);
});

test("Search Console verification token is included only when configured", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.locator('meta[name="google-site-verification"]'),
  ).toHaveAttribute("content", "stage1-verification-test-only");
});

test("consent controls remain accessible and do not overflow at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/tools/json-formatter");
  const region = page.getByRole("region", { name: "Analytics preferences" });
  await region.scrollIntoViewIfNeeded();
  await page
    .getByRole("button", { name: "Reject analytics", exact: true })
    .focus();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Allow analytics", exact: true }),
  ).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
});

test("startup defaults precede SDK initialization and page views are counted once per eligible visit", async ({
  page,
  traffic,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Allow analytics", exact: true })
    .click();
  await expect.poll(() => traffic.events.length).toBe(1);
  const commands = await page.evaluate(() =>
    (window.dataLayer ?? []).map((entry) => Array.from(entry)),
  );
  const startupIndex = commands.findIndex((command) => command[0] === "js");
  const defaultsIndex = commands.findIndex(
    (command) =>
      command[0] === "set" &&
      (command[1] as Record<string, unknown>)?.send_page_view === false,
  );
  expect(defaultsIndex).toBeGreaterThanOrEqual(0);
  expect(defaultsIndex).toBeLessThan(startupIndex);
  expect(commands[defaultsIndex][1]).toMatchObject({
    send_page_view: false,
    cookie_prefix: "duh",
    cookie_domain: "none",
    cookie_flags: "SameSite=Lax;Secure",
    page_referrer: "",
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const config = commands.find((command) => command[0] === "config");
  expect(config?.[2]).toMatchObject({ send_page_view: false });
  await page.locator('a[href="/tools/base64"]').first().click();
  await expect.poll(() => traffic.events.length).toBe(3);
  await page
    .getByRole("link", { name: "DevUtilsHub home", exact: true })
    .first()
    .click();
  await expect.poll(() => traffic.events.length).toBe(4);
  expect(traffic.events.map((event) => event.name)).toEqual([
    "page_view",
    "page_view",
    "tool_opened",
    "page_view",
  ]);
  expect(traffic.scripts).toHaveLength(1);
});

// Fulfill this origin exclusively from the local production build. The shared
// guard still blocks every other external request except its exact SDK mocks.
async function serveLocalBuildAtProductionOrigin(page: Page) {
  await page.route(siteConfig.url + "/**", async (route) => {
    const request = route.request();
    expect(request.method()).toBe("GET");
    expect(request.postData()).toBeNull();
    const url = new URL(request.url());
    const response = await route.fetch({
      url: "http://127.0.0.1:3100" + url.pathname + url.search,
    });
    await route.fulfill({ response });
  });
}

for (const crossTab of [false, true]) {
  test(
    "withdrawal deletes actual domain-scoped GA cookies and legacy cookies (" +
      (crossTab ? "cross-tab" : "same-tab") +
      ")",
    async ({ page, context, traffic }) => {
      await serveLocalBuildAtProductionOrigin(page);
      await page.goto(siteConfig.url + "/tools/json-formatter");
      await page
        .getByRole("button", { name: "Allow analytics", exact: true })
        .click();
      await createResult(page, "json-formatter");
      await expect.poll(() => traffic.events.length).toBe(3);
      const input = await page
        .getByLabel("JSON input", { exact: true })
        .inputValue();
      const output = await page
        .getByLabel("JSON output", { exact: true })
        .inputValue();
      let peer: Page | undefined;
      if (crossTab) {
        peer = await context.newPage();
        await serveLocalBuildAtProductionOrigin(peer);
        await peer.goto(siteConfig.url + "/tools/base64");
        await expect.poll(() => traffic.events.length).toBe(5);
      }
      const domain = "." + new URL(siteConfig.url).hostname;
      const cookies = [
        "_ga",
        "_ga_STAGE1TEST",
        "duh_ga_STAGE1TEST",
        "theme",
        "_ga_OTHERSTREAM",
      ].map((name) => ({ name, value: "synthetic", domain, path: "/" }));
      await context.addCookies([
        ...cookies,
        { name: "duh_ga", value: "synthetic", url: siteConfig.url },
      ]);
      const before = await context.cookies();
      for (const name of ["_ga", "_ga_STAGE1TEST", "duh_ga_STAGE1TEST"]) {
        expect(before.find((cookie) => cookie.name === name)).toMatchObject({
          domain,
          path: "/",
        });
      }
      const eventCount = traffic.events.length;
      const rejectionTab = peer ?? page;
      await rejectionTab
        .getByRole("button", { name: "Analytics preferences", exact: true })
        .click();
      await rejectionTab
        .getByRole("button", { name: "Reject analytics", exact: true })
        .click();
      for (const tab of [page, ...(peer ? [peer] : [])]) {
        await expect(
          tab.getByText("Analytics disabled.", { exact: true }),
        ).toBeVisible();
      }
      const remaining = await context.cookies();
      expect(
        remaining.filter((cookie) =>
          ["_ga", "_ga_STAGE1TEST", "duh_ga", "duh_ga_STAGE1TEST"].includes(
            cookie.name,
          ),
        ),
      ).toEqual([]);
      for (const name of ["theme", "_ga_OTHERSTREAM"]) {
        expect(remaining.find((cookie) => cookie.name === name)).toMatchObject({
          value: "synthetic",
          domain,
          path: "/",
        });
      }
      await expect(page.getByLabel("JSON input", { exact: true })).toHaveValue(
        input,
      );
      await expect(page.getByLabel("JSON output", { exact: true })).toHaveValue(
        output,
      );
      await createResult(page, "json-formatter");
      expect(traffic.events).toHaveLength(eventCount);
      await page
        .getByRole("link", { name: "DevUtilsHub home", exact: true })
        .first()
        .click();
      await expect(
        page.getByText("Analytics disabled.", { exact: true }),
      ).toBeVisible();
      await page.reload();
      await expect(
        page.getByText("Analytics disabled.", { exact: true }),
      ).toBeVisible();
      expect(traffic.events).toHaveLength(eventCount);
      expect(
        (await context.cookies()).map((cookie) => cookie.name).sort(),
      ).toEqual(["_ga_OTHERSTREAM", "theme"]);
      await peer?.close();
    },
  );
}

test("saved denial removes legacy GA cookies on initialization without starting the tag", async ({
  page,
  context,
  traffic,
}) => {
  await page.addInitScript(
    (key) => localStorage.setItem(key, "denied"),
    analyticsConsentKey,
  );
  await context.addCookies([
    { name: "_ga", value: "synthetic", url: "http://127.0.0.1:3100" },
    {
      name: "_ga_STAGE1TEST",
      value: "synthetic",
      url: "http://127.0.0.1:3100",
    },
    { name: "theme", value: "dark", url: "http://127.0.0.1:3100" },
  ]);
  await page.goto("/");
  await expect(
    page.getByText("Analytics disabled.", { exact: true }),
  ).toBeVisible();
  expect((await context.cookies()).map((cookie) => cookie.name)).toEqual([
    "theme",
  ]);
  expect(traffic).toEqual({ scripts: [], events: [] });
});
