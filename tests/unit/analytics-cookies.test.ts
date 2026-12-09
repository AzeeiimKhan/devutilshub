import assert from "node:assert/strict";
import { test } from "node:test";
import { analyticsCookieExpirations } from "@/lib/analytics-cookies";

const id = "G-STAGE1TEST";
const host = "devutilshub-gamma.vercel.app";

test("analytics expires only the current stream and application-owned cookie names", () => {
  const expired = analyticsCookieExpirations(
    "_ga=base; _ga_STAGE1TEST=stream; duh_ga=legacy; duh_ga_STAGE1TEST=legacy-stream; theme=dark; session=keep; _ga_OTHERSTREAM=keep; _gid=keep; duh_garden=keep; duh_gaother=keep",
    host,
    id,
  );
  assert.deepEqual(
    [...new Set(expired.map((value) => value.split("=", 1)[0]))],
    ["_ga", "_ga_STAGE1TEST", "duh_ga", "duh_ga_STAGE1TEST"],
  );
  assert.equal(expired.length, 8);
});

test("analytics expires both host-only and exact-host domain cookies at the observed root path", () => {
  assert.deepEqual(analyticsCookieExpirations("_ga=value", host, id), [
    "_ga=; Max-Age=0; Path=/; SameSite=Lax",
    "_ga=; Max-Age=0; Path=/; Domain=devutilshub-gamma.vercel.app; SameSite=Lax",
  ]);
});

test("analytics never expands deletion to shared parent domains or other paths", () => {
  for (const hostname of [host, "tools." + host]) {
    const expired = analyticsCookieExpirations("_ga=value", hostname, id);
    assert.equal(expired.length, 2);
    for (const cookie of expired) {
      assert.match(cookie, /; Path=\/;/);
      const domain = /; Domain=([^;]+);/.exec(cookie)?.[1];
      if (domain) assert.equal(domain, hostname);
      assert.ok(!cookie.includes("Domain=vercel.app"));
      assert.ok(!cookie.includes("Domain=.vercel.app"));
    }
  }
});

test("missing or unrelated cookies require no deletion", () => {
  assert.deepEqual(analyticsCookieExpirations("", host, id), []);
  assert.deepEqual(
    analyticsCookieExpirations("theme=dark; _ga_OTHERSTREAM=keep", host, id),
    [],
  );
});

test("duplicate visible names are expired once per supported scope", () => {
  assert.equal(
    analyticsCookieExpirations("_ga=host; _ga=domain", host, id).length,
    2,
  );
});

test("unconfigured or malformed stream IDs do not authorize standard GA cookie deletion", () => {
  for (const value of [undefined, "", "G-TEST; Domain=vercel.app"]) {
    assert.deepEqual(
      analyticsCookieExpirations("_ga=keep; _ga_STAGE1TEST=keep", host, value),
      [],
    );
    assert.equal(
      analyticsCookieExpirations("duh_ga=owned", host, value).length,
      2,
    );
  }
});

test("invalid domain characters and IPv6 use only host-only expiration", () => {
  for (const hostname of ["", "[::1]", "site.example; Domain=vercel.app"]) {
    assert.deepEqual(analyticsCookieExpirations("_ga=value", hostname, id), [
      "_ga=; Max-Age=0; Path=/; SameSite=Lax",
    ]);
  }
});
