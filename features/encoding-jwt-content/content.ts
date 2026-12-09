import type { ToolWorkedExample } from "@/types/tool";

export const encodingJwtSlugs = [
  "base64",
  "url-encode-decode",
  "jwt-decoder",
] as const;
export type EncodingJwtSlug = (typeof encodingJwtSlugs)[number];

type TransformExample = ToolWorkedExample & {
  mode: "encode" | "decode";
  outcome: "success" | "error";
};

type Guide = {
  title: string;
  introduction: string;
  steps: string[];
  notes: { title: string; description: string }[];
  examples: ToolWorkedExample[];
};

export const base64Examples: TransformExample[] = [
  {
    id: "utf8-accent",
    title: "Encode accented text",
    description: "Encode converts the text to UTF-8 bytes before Base64.",
    input: "Café",
    mode: "encode",
    outcome: "success",
    outputLabel: "Encode output",
    output: "Q2Fmw6k=",
  },
  {
    id: "utf8-emoji",
    title: "Encode an emoji",
    description: "This emoji occupies four UTF-8 bytes, not one byte.",
    input: "😀",
    mode: "encode",
    outcome: "success",
    outputLabel: "Encode output",
    output: "8J+YgA==",
  },
  {
    id: "unpadded-input",
    title: "Decode without padding",
    description: "Valid unpadded standard Base64 is accepted.",
    input: "SGVsbG8",
    mode: "decode",
    outcome: "success",
    outputLabel: "Decode output",
    output: "Hello",
  },
  {
    id: "base64url-rejected",
    title: "Base64URL is a different alphabet",
    description: "A hyphen is not part of the standard Base64 alphabet.",
    input: "8J-YgA",
    mode: "decode",
    outcome: "error",
    outputLabel: "Decode error",
    output:
      "Invalid Base64. Check that the input contains valid Base64 characters and padding.",
  },
  {
    id: "invalid-utf8",
    title: "Valid bytes are not always UTF-8 text",
    description:
      "The decoded byte FF is not valid UTF-8. This is not a binary-file decoder.",
    input: "/w==",
    mode: "decode",
    outcome: "error",
    outputLabel: "Decode error",
    output:
      "Invalid Base64 or UTF-8 text. Check the value and try decoding again.",
  },
];

export const urlExamples: TransformExample[] = [
  {
    id: "query-value",
    title: "Encode one query parameter value",
    description:
      "Escape punctuation within a value before placing it in a URL.",
    input: "a+b c&x=1",
    mode: "encode",
    outcome: "success",
    outputLabel: "Encode output",
    output: "a%2Bb%20c%26x%3D1",
  },
  {
    id: "literal-plus",
    title: "A plus sign stays a plus sign",
    description:
      "Decode does not apply form-body rules that turn + into a space.",
    input: "a+b",
    mode: "decode",
    outcome: "success",
    outputLabel: "Decode output",
    output: "a+b",
  },
  {
    id: "encode-percent",
    title: "Encoding an encoded value adds a layer",
    description: "The percent sign is encoded as %25.",
    input: "hello%20world",
    mode: "encode",
    outcome: "success",
    outputLabel: "Encode output",
    output: "hello%2520world",
  },
  {
    id: "decode-once",
    title: "Decode removes one layer",
    description: "The remaining %20 is text in this result, not decoded again.",
    input: "hello%2520world",
    mode: "decode",
    outcome: "success",
    outputLabel: "Decode output",
    output: "hello%20world",
  },
  {
    id: "invalid-percent-utf8",
    title: "A byte sequence must be valid UTF-8",
    description: "FF is hexadecimal, but it cannot stand alone as UTF-8 text.",
    input: "%FF",
    mode: "decode",
    outcome: "error",
    outputLabel: "Decode error",
    output:
      "Invalid URL encoding. Check for incomplete or malformed percent-encoded sequences.",
  },
];

export const jwtExamples: ToolWorkedExample[] = [
  {
    id: "numeric-time-claims",
    title: "Read numeric time claims",
    description:
      "A demonstration token with a placeholder signature, not a real credential. These are UTC ISO dates; the workspace shows dates in your local timezone. Signature not verified.",
    input:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZW1vLXVzZXIiLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6NDEwMjQ0NDgwMH0.ZGVtby1zaWduYXR1cmU",
    outputLabel: "Time-claim excerpt (UTC)",
    output:
      "iat: 1700000000 → 2023-11-14T22:13:20.000Z\nexp: 4102444800 → 2100-01-01T00:00:00.000Z\nSignature verified: No (this decoder did not perform verification)",
  },
  {
    id: "string-time-claims",
    title: "String dates remain payload values",
    description:
      "These strings remain visible in the decoded payload, but no time cards are created for them. Signature not verified.",
    input:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOiIxNzAwMDAwMDAwIiwiZXhwIjoiNDEwMjQ0NDgwMCJ9.ZGVtby1zaWduYXR1cmU",
    outputLabel: "Decoded payload and time interpretation",
    output:
      '{\n  "iat": "1700000000",\n  "exp": "4102444800"\n}\nNo numeric iat, exp, or nbf claims were found.\nSignature verified: No (this decoder did not perform verification)',
  },
];

export const encodingJwtGuides: Record<EncodingJwtSlug, Guide> = {
  base64: {
    title: "Convert standard Base64 and UTF-8 text",
    introduction:
      "Encode turns text into UTF-8 bytes and then standard Base64. Decode requires the resulting bytes to be valid UTF-8 text. This tool is not a general binary-file decoder or a Base64URL converter.",
    steps: [
      "Paste the original text and choose Encode, or paste standard Base64 and choose Decode. The buttons run the selected operation immediately.",
      "Inspect the output or error. On decode, confirm the source uses standard Base64 rather than the URL-safe alphabet.",
      "Use Copy or Download to save the result. Swap reverses the mode and exchanges input and output for a round trip.",
    ],
    notes: [
      {
        title: "Whitespace and canonical output",
        description:
          "Encode preserves whitespace as part of the input text. Decode removes whitespace, including spaces, tabs and line breaks, before checking Base64. Valid missing padding is accepted; malformed padding and non-canonical padding bits are rejected. Encode produces the standard alphabet with required = padding and no added line breaks.",
      },
      {
        title: "Count bytes, not characters",
        description:
          "For n UTF-8 bytes, padded Base64 contains 4 × ceil(n / 3) characters. The overhead approaches 33% for larger byte sequences and can be greater for short inputs. Accents and emoji can use multiple bytes per character.",
      },
      {
        title: "Text decoding has limits",
        description:
          "Standard Base64 uses + and /; Base64URL uses - and _. Shared-alphabet inputs may look identical, but this tool does not convert URL-safe variants. Decoded binary that is not valid UTF-8 is rejected. Encoding also rejects incomplete Unicode surrogate characters.",
      },
    ],
    examples: base64Examples,
  },
  "url-encode-decode": {
    title: "Encode a component, not a whole URL",
    introduction:
      "This tool uses JavaScript encodeURIComponent and decodeURIComponent. It transforms individual URL components; it does not parse full URLs, parse form bodies or sanitize HTML.",
    steps: [
      "Start with one raw query parameter value, such as a+b c&x=1. Paste it and choose Encode.",
      "Place the result after the parameter name: https://example.com/search?q=a%2Bb%20c%26x%3D1. Keep the URL structure outside the encoded value.",
      "To inspect a percent-encoded value, paste just that value and choose Decode. Decode removes one layer; use Copy or Download to save the result.",
    ],
    notes: [
      {
        title: "Plus signs and spaces are different",
        description:
          "Encode represents a space as %20 and a literal + as %2B. Decode leaves a literal + unchanged. The separate application/x-www-form-urlencoded convention treats + as a space; this tool does not perform that form-body conversion.",
      },
      {
        title: "Decode only the intended layer",
        description:
          "Encoding a percent sign produces %25. Decoding hello%2520world once produces hello%20world, not hello world. Do not repeatedly decode an unfamiliar value until it looks readable; each step changes what downstream software will interpret.",
      },
      {
        title: "Escaping is not sanitization",
        description:
          "JavaScript leaves !'()* unescaped with encodeURIComponent. Component encoding is not HTML escaping, URL validation or an injection defense by itself. Use the destination's appropriate validation and escaping rules.",
      },
      {
        title: "Malformed sequences are errors",
        description:
          "Decode rejects incomplete percent sequences, non-hexadecimal escapes and byte sequences that are not valid UTF-8, including %FF. Encode rejects incomplete Unicode surrogate characters.",
      },
    ],
    examples: urlExamples,
  },
  "jwt-decoder": {
    title: "Inspect a supported token without trusting it",
    introduction:
      "This decoder accepts three-section signed JWT-style tokens. Their header and payload are encoded, not encrypted. It does not decrypt five-section JWE tokens, and decoding never verifies a signature or establishes trust.",
    steps: [
      "Use a demonstration token where possible. Paste only the token, without a Bearer prefix, and choose Decode.",
      "Inspect the decoded header, payload and numeric time claims. Treat all displayed claims as unverified input.",
      "Use Copy Header, Copy Payload or Download for inspection. A readable payload and an Active status are not evidence of authenticity or permission.",
    ],
    notes: [
      {
        title: "Actual input requirements",
        description:
          "Provide three non-empty dot-separated sections. Header and payload must decode from Base64URL as UTF-8 JSON objects, not arrays or primitive roots. The signature section must be decodable Base64URL, but it is not cryptographically checked. Surrounding whitespace is trimmed; a Bearer prefix is not accepted. Empty-signature unsecured tokens are rejected.",
      },
      {
        title: "Numeric claims use Unix seconds",
        description:
          "Only finite numeric iat, exp and nbf values are time-interpreted. String-valued dates stay visible in the payload without time interpretation. A finite number can still be outside the browser's Date range; such a claim shows Date unavailable.",
      },
      {
        title: "Your device clock is not an authority",
        description:
          "Time status is calculated using the device clock when you decode. The workspace displays local dates; copied and downloaded dates use UTC ISO notation. A wrong clock can change expiry or not-before status. These observations are not authentication or authorization decisions.",
      },
      {
        title: "Verification belongs in a trusted system",
        description:
          "This tool does not verify the signature, issuer, audience or trustworthiness. Use a trusted JWT library and your application's validation rules before accepting a token. Avoid exposing production access tokens unnecessarily.",
      },
    ],
    examples: jwtExamples,
  },
};

export function getEncodingJwtGuide(slug: string) {
  return Object.hasOwn(encodingJwtGuides, slug)
    ? encodingJwtGuides[slug as EncodingJwtSlug]
    : null;
}
