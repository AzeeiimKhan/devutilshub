import assert from "node:assert/strict";
import { test } from "node:test";

import {
  analyticsConsentKey,
  analyticsDeniedSessionKey,
  readStoredConsent,
  writeStoredConsent,
  type ConsentStorage,
} from "@/lib/analytics-consent";

function storage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  const state = { writesFail: false, removalsFail: false, readsFail: false };
  const api: ConsentStorage = {
    getItem(key) {
      if (state.readsFail) throw new Error("Blocked read");
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      if (state.writesFail) throw new Error("Blocked write");
      values.set(key, value);
    },
    removeItem(key) {
      if (state.removalsFail) throw new Error("Blocked removal");
      values.delete(key);
    },
  };
  return { values, state, api };
}

test("withdrawal survives reload despite a readable stale grant and failed local writes/removals", () => {
  const shared = storage({ [analyticsConsentKey]: "granted" });
  const session = storage();
  assert.equal(readStoredConsent(shared.api, session.api), "granted");
  shared.state.writesFail = true;
  shared.state.removalsFail = true;
  writeStoredConsent("denied", shared.api, session.api);
  assert.equal(shared.values.get(analyticsConsentKey), "granted");
  assert.equal(session.values.get(analyticsDeniedSessionKey), "denied");
  assert.equal(readStoredConsent(shared.api, session.api), "denied");
  // Even after local storage recovers, the current tab's rejection is retained.
  shared.state.writesFail = false;
  shared.state.removalsFail = false;
  assert.equal(readStoredConsent(shared.api, session.api), "denied");
});

test("failed denial falls back to removing the shared grant if the session marker cannot be written", () => {
  const shared = storage({ [analyticsConsentKey]: "granted" });
  const session = storage();
  shared.state.writesFail = true;
  session.state.writesFail = true;
  writeStoredConsent("denied", shared.api, session.api);
  assert.equal(shared.values.has(analyticsConsentKey), false);
  assert.notEqual(readStoredConsent(shared.api, session.api), "granted");
});

test("readable grants fail closed when all writes and removals stay blocked after reload", () => {
  const shared = storage({ [analyticsConsentKey]: "granted" });
  const session = storage();
  for (const store of [shared, session]) {
    store.state.writesFail = true;
    store.state.removalsFail = true;
  }
  writeStoredConsent("denied", shared.api, session.api);
  assert.equal(shared.values.get(analyticsConsentKey), "granted");
  assert.equal(readStoredConsent(shared.api, session.api), "denied");
});

test("session storage failures cannot be bypassed by a writable saved grant", () => {
  const shared = storage({ [analyticsConsentKey]: "granted" });
  const session = storage();
  session.state.writesFail = true;
  assert.equal(readStoredConsent(shared.api, session.api), "denied");
  session.state.writesFail = false;
  session.state.readsFail = true;
  assert.notEqual(readStoredConsent(shared.api, session.api), "granted");
  assert.notEqual(readStoredConsent(shared.api, null), "granted");
});

test("fresh explicit regrant clears the session denial and preserves normal saved consent", () => {
  const shared = storage();
  const session = storage();
  assert.equal(readStoredConsent(shared.api, session.api), null);
  writeStoredConsent("denied", shared.api, session.api);
  assert.equal(readStoredConsent(shared.api, session.api), "denied");
  writeStoredConsent("granted", shared.api, session.api);
  assert.equal(session.values.has(analyticsDeniedSessionKey), false);
  assert.equal(readStoredConsent(shared.api, session.api), "granted");
  assert.deepEqual([...shared.values.keys()], [analyticsConsentKey]);
  assert.equal(session.values.size, 0);
});

test("unavailable stores and malformed choices never imply a grant", () => {
  assert.equal(readStoredConsent(null, null), null);
  const shared = storage({ [analyticsConsentKey]: "true" });
  const session = storage();
  assert.equal(readStoredConsent(shared.api, session.api), null);
  shared.state.readsFail = true;
  assert.equal(readStoredConsent(shared.api, session.api), null);
});
