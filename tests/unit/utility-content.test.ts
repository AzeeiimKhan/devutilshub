import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import {
  uuidIllustration,
  timestampExamples,
  hashExamples,
  getUtilityGuide,
} from "@/features/utility-content/content";
import {
  generateUuids,
  UUID_QUANTITIES,
} from "@/features/uuid-generator/lib/uuid-generator";
import {
  timestampToDate,
  dateInputToTimestamp,
} from "@/features/timestamp-converter/lib/timestamp-converter";
import {
  generateHash,
  HASH_ALGORITHMS,
  MAX_HASH_INPUT_BYTES,
} from "@/features/hash-generator/lib/hash-generator";

test("UUID illustration is v4-shaped; the existing test seam reproduces only this fixture", () => {
  assert.match(
    uuidIllustration.output,
    /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/,
  );
  assert.deepEqual(
    generateUuids(1, () => uuidIllustration.output),
    { ok: true, values: [uuidIllustration.output] },
  );
  assert.match(uuidIllustration.description, /Illustrative only/);
});

test("UUID documented quantities each produce the requested batch size", () => {
  assert.deepEqual(UUID_QUANTITIES, [1, 10, 100]);
  for (const quantity of UUID_QUANTITIES) {
    const result = generateUuids(quantity);
    assert(result.ok);
    assert.equal(result.values.length, quantity);
    for (const value of result.values)
      assert.match(
        value,
        /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/,
      );
  }
});

for (const example of timestampExamples) {
  if (example.mode === "timestamp") {
    test(`Timestamp published example: ${example.id}`, () => {
      const result = timestampToDate(example.input, example.unit);
      assert.equal(result.ok, example.outcome === "success");
      assert.equal(result.ok ? result.value.iso : result.error, example.output);
    });
  } else if (example.timezone === "utc") {
    test(`Timestamp published UTC date: ${example.id}`, () => {
      const result = dateInputToTimestamp(example.input, "utc");
      assert(result.ok);
      assert.equal(String(result.value[example.resultField]), example.output);
    });
  }
}
// Named local-zone examples run through the actual workspace in Chromium E2E
// contexts, without changing this unit process's timezone.

test("Timestamp range includes both Date boundaries and rejects the next millisecond", () => {
  for (const [input, iso] of [
    ["-8640000000000000", "-271821-04-20T00:00:00.000Z"],
    ["8640000000000000", "+275760-09-13T00:00:00.000Z"],
  ]) {
    const result = timestampToDate(input, "milliseconds");
    assert(result.ok);
    assert.equal(result.value.iso, iso);
  }
  for (const input of ["-8640000000000001", "8640000000000001"])
    assert.equal(timestampToDate(input, "milliseconds").ok, false);
  assert.equal(dateInputToTimestamp("10000-01-01T00:00", "utc").ok, false);
});

for (const example of hashExamples) {
  test(`Hash published example: ${example.id}`, async () => {
    const result = await generateHash(example.input, example.algorithm);
    assert(result.ok);
    assert.equal(result.value.hash, example.output);
    assert.equal(
      result.value.inputBytes,
      Buffer.byteLength(example.input, "utf8"),
    );
    assert.equal(
      result.value.hash,
      createHash(example.algorithm.toLowerCase().replace("-", ""))
        .update(example.input, "utf8")
        .digest("hex"),
    );
  });
}

test("Hash distinguishes newline and Unicode representations without trimming", async () => {
  const results = await Promise.all(
    ["abc", "abc\n", "\u00e9", "e\u0301", " "].map((s) =>
      generateHash(s, "SHA-256"),
    ),
  );
  for (const result of results) assert(result.ok);
  assert(
    results[0].ok &&
      results[1].ok &&
      results[2].ok &&
      results[3].ok &&
      results[4].ok,
  );
  assert.equal(results[0].value.inputBytes, 3);
  assert.equal(results[1].value.inputBytes, 4);
  assert.notEqual(results[0].value.hash, results[1].value.hash);
  assert.notEqual(results[2].value.hash, results[3].value.hash);
  assert.equal(results[4].value.inputBytes, 1);
  assert.equal((await generateHash("", "SHA-256")).ok, false);
});

for (const algorithm of HASH_ALGORITHMS) {
  test(`Hash exact UTF-8 byte boundary: ${algorithm}`, async () => {
    assert.equal(MAX_HASH_INPUT_BYTES, 5242880);
    for (const character of ["a", "\u00e9"]) {
      const text = character.repeat(
        MAX_HASH_INPUT_BYTES / Buffer.byteLength(character, "utf8"),
      );
      const result = await generateHash(text, algorithm);
      assert(result.ok);
      assert.equal(result.value.inputBytes, MAX_HASH_INPUT_BYTES);
      assert.equal(
        result.value.hash,
        createHash(algorithm.toLowerCase().replace("-", ""))
          .update(text, "utf8")
          .digest("hex"),
      );
      const above = await generateHash(text + "a", algorithm);
      assert(!above.ok);
      assert.match(above.error, /5 MiB UTF-8 limit/);
    }
  });
}

test("Utility guides leave all earlier content and unknown slugs alone", () => {
  for (const slug of [
    "json-formatter",
    "json-validator",
    "json-compare",
    "base64",
    "url-encode-decode",
    "jwt-decoder",
    "__proto__",
    "unknown",
  ])
    assert.equal(getUtilityGuide(slug), null);
});
