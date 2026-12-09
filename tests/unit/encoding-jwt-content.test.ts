import assert from "node:assert/strict";
import { test } from "node:test";

import {
  base64Examples,
  urlExamples,
  jwtExamples,
  getEncodingJwtGuide,
} from "@/features/encoding-jwt-content/content";
import { transformBase64 } from "@/features/base64/lib/base64";
import { transformUrlComponent } from "@/features/url-encoding/lib/url-encoding";
import {
  decodeJwt,
  decodedJwtAsText,
  decodedJwtDownload,
} from "@/features/jwt-decoder/lib/jwt-decoder";
import { jwtFixture, jwtRejections } from "../fixtures/encoding-jwt";

for (const [tool, examples, transform] of [
  ["Base64", base64Examples, transformBase64],
  ["URL", urlExamples, transformUrlComponent],
] as const) {
  for (const example of examples) {
    test(`${tool} published example: ${example.id}`, () => {
      const result = transform(example.input, example.mode);
      assert.equal(result.ok, example.outcome === "success");
      assert.equal(result.ok ? result.output : result.error, example.output);
    });
  }
}

test("Base64 whitespace is removed only during decoding", () => {
  assert.deepEqual(transformBase64(" S G\nVs\tbG8=\r ", "decode"), {
    ok: true,
    output: "Hello",
  });
  const encoded = transformBase64(" Hello\n", "encode");
  assert(encoded.ok);
  assert.deepEqual(transformBase64(encoded.output, "decode"), {
    ok: true,
    output: " Hello\n",
  });
});

test("Base64 encode is canonical and decode rejects non-canonical padding bits", () => {
  assert.deepEqual(transformBase64("Hello", "encode"), {
    ok: true,
    output: "SGVsbG8=",
  });
  assert.equal(transformBase64("AB==", "decode").ok, false);
  assert.equal(transformBase64("SGVsbG8===", "decode").ok, false);
  for (const input of ["a", "Café", "😀", "a".repeat(300)]) {
    const result = transformBase64(input, "encode");
    assert(result.ok);
    assert.equal(
      result.output.length,
      4 * Math.ceil(new TextEncoder().encode(input).length / 3),
    );
  }
});

test("URL component punctuation follows encodeURIComponent without HTML escaping", () => {
  assert.deepEqual(transformUrlComponent("!'()*", "encode"), {
    ok: true,
    output: "!'()*",
  });
});

test("Published JWT time excerpt matches helper dates and explicit non-verification", () => {
  const result = decodeJwt(jwtExamples[0].input, 1800000000);
  assert(result.ok);
  assert.deepEqual(result.value.payload, {
    sub: "demo-user",
    iat: 1700000000,
    exp: 4102444800,
  });
  const note = decodedJwtAsText(result.value).split("\n\n").at(-1)!;
  const excerpt = [
    ...result.value.claims.map(
      (claim) => `${claim.name}: ${claim.value} → ${claim.isoDate}`,
    ),
    note,
  ].join("\n");
  assert.equal(excerpt, jwtExamples[0].output);
  assert.equal(decodedJwtDownload(result.value).signatureVerified, false);
});

test("Published string-valued JWT dates stay in payload without time interpretation", () => {
  const result = decodeJwt(jwtExamples[1].input, 1800000000);
  assert(result.ok);
  assert.equal(result.value.claims.length, 0);
  const note = decodedJwtAsText(result.value).split("\n\n").at(-1)!;
  assert.equal(
    [
      result.value.prettyPayload,
      "No numeric iat, exp, or nbf claims were found.",
      note,
    ].join("\n"),
    jwtExamples[1].output,
  );
});

for (const example of jwtRejections) {
  test(`JWT documented rejection: ${example.name}`, () => {
    assert.deepEqual(decodeJwt(example.input), {
      ok: false,
      error: example.error,
    });
  });
}

test("JWT time status depends on the supplied device time, not verification", () => {
  const token = jwtFixture({
    iat: 1700000000,
    exp: 1800000000,
    nbf: 1750000000,
  });
  const early = decodeJwt(token, 1700000000);
  const late = decodeJwt(token, 1800000000);
  assert(early.ok && late.ok);
  assert.deepEqual(
    early.value.claims.map((claim) => claim.status),
    ["issued", "active", "not-active"],
  );
  assert.deepEqual(
    late.value.claims.map((claim) => claim.status),
    ["issued", "expired", "already-active"],
  );
  assert.equal(decodedJwtDownload(early.value).signatureVerified, false);
  assert.equal(decodedJwtDownload(late.value).signatureVerified, false);
});

test("JWT interprets only finite numeric dates and reports out-of-range dates", () => {
  // JSON.parse accepts the exponent syntax, but its value is Infinity.
  const token = jwtFixture({}).replace(
    ".e30.",
    `.${Buffer.from('{"iat":1e400,"exp":1e300,"nbf":1700000000}').toString("base64url")}.`,
  );
  const result = decodeJwt(token, 1800000000);
  assert(result.ok);
  assert.deepEqual(
    result.value.claims.map((claim) => claim.name),
    ["exp", "nbf"],
  );
  assert.equal(result.value.claims[0].isoDate, null);
  assert.equal(result.value.claims[0].status, "unknown");
  assert.equal(result.value.claims[1].isoDate, "2023-11-14T22:13:20.000Z");
});

test("JWT trims surrounding whitespace but does not require trusted signature bytes", () => {
  const result = decodeJwt(` \n${jwtExamples[0].input}\t `, 1800000000);
  assert(result.ok);
  assert.equal(decodedJwtDownload(result.value).signatureVerified, false);
});

test("Encoding guides do not alter the JSON guides or other tool routes", () => {
  for (const slug of [
    "json-formatter",
    "json-validator",
    "json-compare",
    "uuid-generator",
    "timestamp-converter",
    "hash-generator",
    "__proto__",
    "unknown",
  ])
    assert.equal(getEncodingJwtGuide(slug), null);
});
