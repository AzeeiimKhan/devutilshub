import assert from "node:assert/strict";
import { test } from "node:test";

import { getJsonGuide, jsonGuides } from "@/features/json-content/content";
import { transformJson } from "@/features/json-formatter/lib/json-processing";
import { validateJson } from "@/features/json-validator/lib/json-validation";
import {
  compareJson,
  comparisonAsText,
} from "@/features/json-compare/lib/json-compare";

for (const example of jsonGuides["json-formatter"].examples) {
  test(`Formatter worked example: ${example.id}`, () => {
    const result = transformJson(example.input, "minify");
    assert(result.ok);
    assert.equal(result.output, example.output);
  });
}

test("Exact identifier digits survive when supplied as a source string", () => {
  const source = '{"id":"9007199254740993"}';
  const result = transformJson(source, "minify");
  assert(result.ok);
  assert.equal(result.output, source);
});

for (const example of jsonGuides["json-validator"].examples) {
  test(`Validator worked example: ${example.id}`, () => {
    const result = validateJson(example.input);
    if (!result.ok) {
      assert.equal(example.id, "invalid-array-comma");
      assert.equal(example.output, "Invalid JSON syntax");
      return;
    }
    const { rootType, entries, entryLabel, depth } = result.structure;
    const lines = ["Valid JSON", `Root type: ${rootType}`];
    if (entries !== null) lines.push(`Root ${entryLabel}: ${entries}`);
    lines.push(`Nesting depth: ${depth}`);
    if (entries === null) lines.push("No root property or item count");
    assert.equal(lines.join("\n"), example.output);
  });
}

for (const example of jsonGuides["json-compare"].examples) {
  test(`Compare worked example: ${example.id}`, () => {
    const result = compareJson(example.input, example.secondaryInput!);
    assert(result.ok);
    assert.equal(comparisonAsText(result), example.output);
  });
}

test("Swapping original and target reverses the documented array insertion", () => {
  const example = jsonGuides["json-compare"].examples.find(
    (item) => item.id === "array-insertion",
  )!;
  const result = compareJson(example.secondaryInput!, example.input);
  assert(result.ok);
  assert.deepEqual(result.summary, {
    total: 3,
    added: 0,
    removed: 1,
    changed: 2,
    unchanged: 0,
  });
  assert.deepEqual(result.differences, [
    { kind: "changed", path: "items[0]", before: "X", after: "A" },
    { kind: "changed", path: "items[1]", before: "A", after: "B" },
    { kind: "removed", path: "items[2]", before: "B" },
  ]);
});

test("JSON guides do not add content to the other six tools or unknown routes", () => {
  for (const slug of [
    "base64",
    "url-encode-decode",
    "jwt-decoder",
    "uuid-generator",
    "timestamp-converter",
    "hash-generator",
    "__proto__",
    "missing",
  ]) {
    assert.equal(getJsonGuide(slug), null);
  }
});
