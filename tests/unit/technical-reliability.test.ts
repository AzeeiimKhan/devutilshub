import assert from "node:assert/strict";
import { test } from "node:test";
import {
  parseJson,
  transformJson,
} from "@/features/json-formatter/lib/json-processing";
import { validateJson } from "@/features/json-validator/lib/json-validation";
import {
  compareJson,
  comparisonAsText,
} from "@/features/json-compare/lib/json-compare";
import {
  timestampToDate,
  type TimestampUnit,
} from "@/features/timestamp-converter/lib/timestamp-converter";

const nested = (depth: number, object = false) =>
  object
    ? '{"x":'.repeat(depth) + "0" + "}".repeat(depth)
    : "[".repeat(depth) + "0" + "]".repeat(depth);

for (const object of [false, true]) {
  test(
    "JSON: exact 1,000-level boundary remains processable and exportable, object=" +
      object,
    () => {
      const input = nested(1_000, object);
      assert.equal(transformJson(input, "format").ok, true);
      assert.equal(transformJson(input, "minify").ok, true);
      const validation = validateJson(input);
      assert(validation.ok);
      assert.equal(validation.structure.depth, 1_000);
      const identical = compareJson(input, input);
      assert(identical.ok);
      assert.equal(identical.summary.total, 0);
      for (const [a, b] of [
        ["null", input],
        [input, "null"],
        [object ? "[]" : "{}", input],
      ]) {
        const changed = compareJson(a, b);
        assert(changed.ok);
        assert.equal(changed.summary.total, 1);
        assert(comparisonAsText(changed).includes(input));
      }
    },
  );
  for (const depth of [1_001, 10_000]) {
    test(
      "JSON: over-limit depth " + depth + " fails gracefully, object=" + object,
      () => {
        const input = nested(depth, object);
        assert.equal(
          parseJson(input).ok,
          true,
          "Depth is not a JSON syntax rule",
        );
        for (const result of [
          transformJson(input, "format"),
          transformJson(input, "minify"),
          validateJson(input),
        ]) {
          assert(!result.ok);
          assert.equal(result.error.kind, "limit");
          assert.match(result.error.message, /1,000/);
        }
        for (const [a, b] of [
          [input, input],
          ["{}", input],
          [input, "{}"],
          ["null", input],
        ]) {
          const result = compareJson(a, b);
          assert(!result.ok);
          assert.match(comparisonAsText(result), /NOT PROCESSED/);
          assert.doesNotMatch(comparisonAsText(result), /RangeError/);
        }
        assert.equal(transformJson('{"ok":true}', "minify").ok, true);
      },
    );
  }
}

test("JSON: sibling depth, bracket strings and syntax failures remain distinct", () => {
  assert.equal(
    validateJson(JSON.stringify({ text: "[".repeat(10_000) })).ok,
    true,
  );
  assert.equal(
    validateJson('{"shallow":[],"deep":' + nested(1_000) + "}").ok,
    false,
  );
  const mixed = compareJson(nested(1_001), "{");
  assert(!mixed.ok && !mixed.inputA.ok && !mixed.inputB.ok);
  assert.equal(mixed.inputA.error.kind, "limit");
  assert.equal(mixed.inputB.error.kind, undefined);
  assert.match(comparisonAsText(mixed), /JSON B: INVALID/);
});

test("JSON: unexpected serialization failures return sanitized recoverable errors", (t) => {
  t.mock.method(JSON, "stringify", () => {
    throw new RangeError("private raw failure");
  });
  for (const result of [
    transformJson("{}", "format"),
    transformJson("{}", "minify"),
    validateJson("{}"),
  ]) {
    assert(!result.ok);
    assert.equal(result.error.kind, "processing");
    assert.doesNotMatch(result.error.message, /private|RangeError/);
  }
});

test("JSON: comparison failures are contained after successful parsing", (t) => {
  t.mock.method(Object, "keys", () => {
    throw new RangeError("private comparison failure");
  });
  const result = compareJson('{"a":1}', '{"a":2}');
  assert(!result.ok);
  assert.equal(result.inputA.ok, true);
  assert.equal(result.inputB.ok, true);
  assert.equal(result.error?.kind, "processing");
  assert.doesNotMatch(comparisonAsText(result), /private|RangeError/);
});

test("JSON: parser resource failures are not labelled syntax errors", (t) => {
  t.mock.method(JSON, "parse", () => {
    throw new RangeError("private parser failure");
  });
  const result = validateJson("{}");
  assert(!result.ok);
  assert.equal(result.error.kind, "processing");
  assert.doesNotMatch(result.error.message, /private|RangeError/);
});

const preciseInputs: Array<[string, TimestampUnit, number]> = [
  ["1704067200.123000", "seconds", 1704067200123],
  ["-1704067200.123000", "seconds", -1704067200123],
  ["+0001.2300e0", "seconds", 1230],
  ["123e-3", "seconds", 123],
  [".001", "seconds", 1],
  ["1.", "seconds", 1000],
  ["1000e-6", "seconds", 1],
  ["1704067200123.000", "milliseconds", 1704067200123],
  ["1.23e2", "milliseconds", 123],
  ["0e-99999", "seconds", 0],
  ["0e99999", "milliseconds", 0],
  ["-0.0000000000", "milliseconds", 0],
  ["8640000000000", "seconds", 8640000000000000],
  ["-8640000000000", "seconds", -8640000000000000],
  ["8639999999999.999", "seconds", 8639999999999999],
  ["-8639999999999.999", "seconds", -8639999999999999],
];
for (const [input, unit, expected] of preciseInputs) {
  test("Timestamp: exact " + input + " " + unit, () => {
    const result = timestampToDate(input, unit);
    assert(result.ok, result.ok ? "" : result.error);
    assert.equal(result.value.milliseconds, expected);
    assert.equal(result.value.iso, new Date(expected).toISOString());
  });
}
for (const [input, unit] of [
  ["1704067200.1230001", "seconds"],
  ["-1704067200.1230001", "seconds"],
  ["1704067200123.0001", "milliseconds"],
  ["8640000000000000.1", "milliseconds"],
  ["1.2345", "seconds"],
  ["1e-99999", "seconds"],
  ["1e-99999", "milliseconds"],
] as const) {
  test(
    "Timestamp: fractional milliseconds reject " + input + " " + unit,
    () => {
      const result = timestampToDate(input, unit);
      assert(!result.ok);
      assert.match(result.error, /more precise than one millisecond/);
    },
  );
}
for (const input of [
  "8640000000000001",
  "-8640000000000001",
  "1e999999",
  "-1e999999",
]) {
  test("Timestamp: rejects out-of-range " + input, () => {
    assert.equal(timestampToDate(input, "milliseconds").ok, false);
  });
}

test("Timestamp: decimal/exponent forms match an independent integer-millisecond oracle", () => {
  for (const magnitude of [
    BigInt("1"),
    BigInt("999"),
    BigInt("1001"),
    BigInt("1704067200123"),
    BigInt("4503599627370495"),
    BigInt("8639999999999999"),
    BigInt("8640000000000000"),
  ]) {
    for (const sign of [BigInt("1"), -BigInt("1")]) {
      const ms = magnitude * sign;
      const prefix = ms < BigInt("0") ? "-" : "";
      const seconds =
        prefix +
        (magnitude / BigInt("1000")).toString() +
        "." +
        (magnitude % BigInt("1000")).toString().padStart(3, "0");
      for (const input of [seconds, seconds + "000", ms.toString() + "e-3"]) {
        const result = timestampToDate(input, "seconds");
        assert(result.ok, input);
        assert.equal(BigInt(result.value.milliseconds), ms);
      }
      assert.equal(
        timestampToDate(seconds + "1", "seconds").ok,
        false,
        seconds + "1 must not round",
      );
    }
  }
});
