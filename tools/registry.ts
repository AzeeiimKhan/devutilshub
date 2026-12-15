import type { ToolMetadata } from "@/types/tool";

export const tools: ToolMetadata[] = [
  {
    slug: "json-formatter",
    title: "JSON Formatter",
    description:
      "Format, minify, and validate JSON locally in a focused browser workspace.",
    category: "json",
    icon: "braces",
    keywords: ["json", "format", "beautify", "prettify", "minify"],
    featured: true,
    popular: true,
    browserOnly: true,
    availability: "available",
    badges: ["browser-only", "privacy-first"],
    examples: [
      {
        id: "nested-object",
        title: "Nested object",
        description: "A user record with nested preferences.",
        input:
          '{"user":{"id":42,"name":"Ada Lovelace","preferences":{"theme":"dark","notifications":true}},"active":true}',
      },
      {
        id: "array-of-objects",
        title: "Array of objects",
        description: "A compact collection of API records.",
        input:
          '[{"id":1,"name":"Build","status":"done"},{"id":2,"name":"Test","status":"running"},{"id":3,"name":"Ship","status":"queued"}]',
      },
      {
        id: "compact-input",
        title: "Compact input",
        description: "A minified configuration object.",
        input:
          '{"environment":"production","features":{"search":true,"sharing":false},"retries":3}',
      },
      {
        id: "escaped-characters",
        title: "Escaped characters",
        description: "Strings containing quotes, slashes, and new lines.",
        input:
          '{"message":"She said \\"hello\\".","path":"C:\\\\dev\\\\tools","lines":"first\\nsecond"}',
      },
      {
        id: "trailing-comma",
        title: "Trailing comma (invalid)",
        description: "An invalid object for testing error feedback.",
        input: '{"name":"DevUtilsHub","private":true,}',
      },
    ],
    commonMistakes: [
      {
        title: "Trailing comma",
        description:
          "Remove the final comma before a closing brace or bracket.",
        example: '{"enabled": true,}',
      },
      {
        title: "Missing closing brace or bracket",
        description:
          "Every opening object or array delimiter needs a matching close.",
        example: '{"items": [1, 2, 3}',
      },
      {
        title: "Unquoted keys",
        description: "JSON property names must be wrapped in double quotes.",
        example: '{status: "ready"}',
      },
      {
        title: "Single quotes",
        description: "JSON strings and property names require double quotes.",
        example: "{'status': 'ready'}",
      },
      {
        title: "Unexpected token",
        description:
          "Look near the reported location for an extra character or delimiter.",
      },
      {
        title: "Comments inside JSON",
        description: "Standard JSON does not support // or /* */ comments.",
        example: '{"enabled": true // remove this comment\n}',
      },
    ],
    relatedTools: ["json-validator", "json-compare", "base64", "jwt-decoder"],
    faq: [
      {
        question: "What does JSON formatting do?",
        answer:
          "Formatting parses your JSON and serializes the resulting values with two-space indentation. Numeric precision and duplicate keys can affect the result; the worked examples explain these limits.",
      },
      {
        question: "Is my JSON uploaded?",
        answer:
          "No. Parsing, formatting, validation, copying, and downloads all happen locally in your browser. Your JSON is never sent to DevUtilsHub.",
      },
      {
        question: "What happens when JSON is invalid?",
        answer:
          "The formatter leaves your input intact and shows a concise error with line and column details when the browser parser provides a reliable location.",
      },
      {
        question:
          "What is the difference between formatting and minifying JSON?",
        answer:
          "Both actions parse and serialize JSON. Formatting adds indentation; minifying omits optional formatting whitespace. Neither is a lossless text-only edit or a JSON canonicalization scheme.",
      },
    ],
  },
  {
    slug: "json-validator",
    title: "JSON Validator",
    description:
      "Validate JSON locally in your browser with useful syntax feedback and no uploads.",
    category: "json",
    icon: "check-braces",
    keywords: ["json", "validate", "lint", "syntax"],
    featured: true,
    popular: true,
    browserOnly: true,
    availability: "available",
    badges: ["browser-only", "privacy-first"],
    examples: [
      {
        id: "valid-object",
        title: "Valid object",
        description: "A small object with common JSON value types.",
        input: '{"name":"DevUtilsHub","browserOnly":true,"version":1}',
        kind: "valid",
      },
      {
        id: "valid-array",
        title: "Valid array",
        description: "An array containing several JSON objects.",
        input: '[{"id":1,"status":"ready"},{"id":2,"status":"pending"}]',
        kind: "valid",
      },
      {
        id: "nested-json",
        title: "Nested JSON",
        description: "A valid object with nested arrays and objects.",
        input:
          '{"user":{"name":"John","roles":["developer","reviewer"],"active":true}}',
        kind: "valid",
      },
      {
        id: "trailing-comma",
        title: "Trailing comma",
        description: "An extra comma before the closing brace.",
        input: '{"name":"DevUtilsHub",}',
        kind: "invalid",
      },
      {
        id: "missing-bracket",
        title: "Missing bracket",
        description: "An array without its closing bracket.",
        input: '{"items":[1,2,3}',
        kind: "invalid",
      },
      {
        id: "single-quotes",
        title: "Single quotes",
        description: "JavaScript-style strings are not valid JSON.",
        input: "{'name':'DevUtilsHub'}",
        kind: "invalid",
      },
    ],
    commonMistakes: [
      {
        title: "Trailing comma",
        description: "Remove the comma before a closing brace or bracket.",
        example: '{"enabled": true,}',
      },
      {
        title: "Missing closing brace or bracket",
        description: "Each opening object or array delimiter needs a match.",
        example: '{"items": [1, 2, 3}',
      },
      {
        title: "Unquoted keys",
        description: "JSON property names must use double quotes.",
        example: '{status: "ready"}',
      },
      {
        title: "Single quotes",
        description:
          "Use double quotes around JSON strings and property names.",
        example: "{'status': 'ready'}",
      },
      {
        title: "Unexpected token",
        description: "Check near the reported location for an extra character.",
        example: '{"count": @}',
      },
      {
        title: "Comments inside JSON",
        description: "Standard JSON does not support line or block comments.",
        example: '{"enabled": true // remove this comment\n}',
      },
    ],
    relatedTools: ["json-formatter", "json-compare", "base64", "jwt-decoder"],
    faq: [
      {
        question: "What is JSON validation?",
        answer:
          "This tool checks JSON syntax: quotes, commas, values and delimiters. It does not apply JSON Schema, required-field checks or business rules.",
      },
      {
        question: "Does validation upload my JSON?",
        answer:
          "No. Validation runs entirely in your browser. Your JSON is never uploaded or sent to DevUtilsHub.",
      },
      {
        question: "Why is my JSON invalid?",
        answer:
          "Common causes include trailing commas, single quotes, unquoted property names, comments, and missing closing braces or brackets.",
      },
      {
        question: "What is the difference between validation and formatting?",
        answer:
          "Validation reports syntax acceptance and parsed structure. Formatting rewrites parsed values with indentation. Both share JavaScript numeric-precision and duplicate-key limitations.",
      },
    ],
  },
  {
    slug: "json-compare",
    title: "JSON Compare",
    description:
      "Compare two JSON documents structurally in your browser with local processing and no uploads.",
    category: "json",
    icon: "compare",
    keywords: ["json", "compare", "diff", "difference"],
    featured: true,
    popular: false,
    browserOnly: true,
    availability: "available",
    badges: ["browser-only", "privacy-first"],
    examples: [
      {
        id: "no-changes",
        title: "No changes",
        description:
          "Equivalent objects with different formatting and key order.",
        input: '{\n  "name": "John",\n  "age": 24\n}',
        secondaryInput: '{"age":24,"name":"John"}',
      },
      {
        id: "changed-property",
        title: "Changed property",
        description: "A primitive value changes between documents.",
        input: '{"name":"John","age":24}',
        secondaryInput: '{"name":"John","age":25}',
      },
      {
        id: "added-property",
        title: "Added property",
        description: "JSON B introduces a property that is absent from A.",
        input: '{"name":"John"}',
        secondaryInput: '{"name":"John","age":24}',
      },
      {
        id: "removed-property",
        title: "Removed property",
        description: "JSON B no longer contains a property from A.",
        input: '{"name":"John","age":24}',
        secondaryInput: '{"name":"John"}',
      },
      {
        id: "nested-change",
        title: "Nested change",
        description: "A deeply nested city value changes.",
        input: '{"user":{"name":"John","address":{"city":"Mumbai"}}}',
        secondaryInput: '{"user":{"name":"John","address":{"city":"Delhi"}}}',
      },
      {
        id: "array-change",
        title: "Array change",
        description: "An array item changes at the same index.",
        input: '{"items":["A","B","C"]}',
        secondaryInput: '{"items":["A","X","C","D"]}',
      },
    ],
    commonMistakes: [
      {
        title: "Structural, not textual",
        description:
          "Whitespace and formatting differences do not count as changes.",
      },
      {
        title: "Valid JSON required",
        description:
          "Both inputs must parse successfully before comparison can begin.",
      },
      {
        title: "Property order is ignored",
        description:
          "Objects with the same keys and values are equal regardless of key order.",
      },
      {
        title: "Arrays use indexes",
        description:
          "Array values are compared at the same index. Moved items are not detected.",
        example: "items[1]",
      },
      {
        title: "Parsed numbers can lose precision",
        description:
          "Different source numbers can become equal after parsing. Exact-digit identifiers should be strings at the original data source.",
      },
    ],
    relatedTools: ["json-formatter", "json-validator", "base64", "jwt-decoder"],
    faq: [
      {
        question: "How does JSON comparison work?",
        answer:
          "Both inputs are parsed using JavaScript JSON.parse, then their values are compared recursively. Results describe changes from original A to target B; parsing can lose numeric precision before comparison.",
      },
      {
        question: "Does formatting or whitespace affect the comparison?",
        answer:
          "No. Whitespace, indentation, and object property order are ignored because comparison happens on parsed JSON values.",
      },
      {
        question: "Can I compare nested JSON?",
        answer:
          "Nested objects and arrays are compared recursively within browser and implementation limits. Paths such as user.address.city locate differences; very deep inputs can exceed those limits.",
      },
      {
        question: "How are arrays compared?",
        answer:
          "Arrays are compared by index. The worked insertion example shows why a shifted item may be reported as changed. Move detection and identifier-based matching are not supported.",
      },
      {
        question: "Is my JSON uploaded?",
        answer:
          "No. Parsing and comparison happen entirely in your browser. Neither JSON document is uploaded or sent to DevUtilsHub.",
      },
    ],
  },
  {
    slug: "base64",
    title: "Base64 Encode / Decode",
    description:
      "Encode and decode Base64 text locally in your browser with no uploads—encoding, not encryption.",
    category: "encoding",
    icon: "binary",
    keywords: ["base64", "encode", "decode", "text"],
    featured: true,
    popular: true,
    browserOnly: true,
    availability: "available",
    badges: ["browser-only", "privacy-first"],
    examples: [
      {
        id: "encode-hello-world",
        title: "Hello World",
        description: "Encode a short ASCII greeting.",
        input: "Hello World",
        mode: "encode",
      },
      {
        id: "encode-json",
        title: "JSON text",
        description: "Encode a compact JSON object as UTF-8.",
        input: '{"name":"DevUtilsHub","private":true}',
        mode: "encode",
      },
      {
        id: "encode-url",
        title: "URL-like text",
        description: "Encode text containing URL punctuation.",
        input: "https://example.com/tools?mode=fast",
        mode: "encode",
      },
      {
        id: "encode-unicode",
        title: "Unicode text",
        description: "Encode accents, non-Latin text, and emoji correctly.",
        input: "Café ☕ — こんにちは 🌍",
        mode: "encode",
      },
      {
        id: "encode-multiline",
        title: "Multiline text",
        description: "Preserve line breaks through a Base64 round trip.",
        input: "first line\nsecond line",
        mode: "encode",
      },
      {
        id: "decode-hello-world",
        title: "Hello World Base64",
        description: "Decode a familiar Base64 value.",
        input: "SGVsbG8gV29ybGQ=",
        mode: "decode",
      },
      {
        id: "decode-json",
        title: "JSON Base64",
        description: "Decode Base64 back into JSON text.",
        input: "eyJzdGF0dXMiOiJyZWFkeSIsImNvdW50IjozfQ==",
        mode: "decode",
      },
      {
        id: "decode-unicode",
        title: "Unicode Base64",
        description: "Decode UTF-8 non-Latin text and emoji.",
        input: "4KSo4KSu4KS44KWN4KSk4KWHIPCfkYs=",
        mode: "decode",
      },
    ],
    commonMistakes: [
      {
        title: "Encoding, not encryption",
        description:
          "Base64 is reversible and provides no confidentiality or password protection. Anyone can decode it without a password or secret key.",
      },
      {
        title: "Larger output",
        description:
          "Padded Base64 approaches 33% overhead for larger byte sequences. Compare UTF-8 bytes, not the number of text characters; short inputs can have greater overhead.",
      },
      {
        title: "Malformed input",
        description:
          "Unexpected characters, length, or padding can make Base64 invalid.",
        example: "SGVsbG8===",
      },
      {
        title: "UTF-8 matters",
        description:
          "This tool decodes standard Base64 to UTF-8 text, not arbitrary binary files. Base64URL uses a different alphabet and is not converted here.",
      },
    ],
    relatedTools: [
      "json-formatter",
      "json-validator",
      "json-compare",
      "url-encode-decode",
      "jwt-decoder",
    ],
    faq: [
      {
        question: "What is Base64?",
        answer:
          "Base64 represents bytes using a limited set of text characters, which is useful when data needs to travel through text-oriented systems.",
      },
      {
        question: "Is Base64 encryption?",
        answer:
          "No. Base64 is encoding, not encryption. It provides no secrecy or protection because anyone can reverse it.",
      },
      {
        question: "Does Base64 work with Unicode?",
        answer:
          "Yes. Complete Unicode text is encoded through UTF-8 bytes. Decoding rejects bytes that are not valid UTF-8; encoding rejects incomplete Unicode surrogate characters.",
      },
      {
        question: "Does Base64 increase the size of data?",
        answer:
          "For n input bytes, padded output has 4 × ceil(n / 3) characters. This approaches 33% overhead for larger inputs; the worked examples show why characters and bytes differ.",
      },
      {
        question: "Is my input uploaded?",
        answer:
          "No. Encoding and decoding happen entirely in your browser. Your input is never uploaded or sent to DevUtilsHub.",
      },
    ],
  },
  {
    slug: "url-encode-decode",
    title: "URL Encode / Decode",
    description:
      "Encode and decode URL components with browser-only percent encoding, local processing, and no uploads—encoding, not encryption.",
    category: "encoding",
    icon: "wrench",
    keywords: ["url", "encode", "decode", "percent", "uri"],
    featured: false,
    popular: true,
    browserOnly: true,
    availability: "available",
    badges: ["browser-only", "privacy-first"],
    examples: [
      {
        id: "simple-text",
        title: "Simple text",
        description: "Encode a space in a short text value.",
        input: "Hello World",
        mode: "encode",
      },
      {
        id: "query-parameter",
        title: "Query parameter",
        description: "Encode a value containing spaces and an ampersand.",
        input: "search term & filters",
        mode: "encode",
      },
      {
        id: "special-characters",
        title: "Special characters",
        description: "Encode URL-reserved punctuation inside a component.",
        input: "hello@example.com?test=1&mode=full",
        mode: "encode",
      },
      {
        id: "unicode",
        title: "Unicode",
        description: "Encode non-Latin text using UTF-8 percent sequences.",
        input: "नमस्ते दुनिया",
        mode: "encode",
      },
      {
        id: "emoji",
        title: "Emoji",
        description: "Encode an emoji alongside ordinary text.",
        input: "DevUtilsHub 🚀",
        mode: "encode",
      },
      {
        id: "already-encoded",
        title: "Already encoded",
        description: "Decode a percent-encoded space.",
        input: "hello%20world",
        mode: "decode",
      },
      {
        id: "url-component",
        title: "URL component",
        description: "Encode a location used as a parameter value.",
        input: "Mumbai & Maharashtra",
        mode: "encode",
      },
      {
        id: "multiline-text",
        title: "Multiline text",
        description: "Encode line breaks and punctuation predictably.",
        input: "first line\nsecond line & notes",
        mode: "encode",
      },
    ],
    commonMistakes: [
      {
        title: "Encoding, not encryption",
        description:
          "Percent encoding is reversible and provides no confidentiality or security.",
      },
      {
        title: "Spaces become %20",
        description:
          "encodeURIComponent represents spaces as %20 rather than a plus sign.",
        example: "hello%20world",
      },
      {
        title: "Hexadecimal bytes",
        description:
          "Percent sequences represent encoded UTF-8 bytes using hexadecimal values.",
        example: "%E2%9C%93",
      },
      {
        title: "Components are not full URLs",
        description:
          "Encoding an entire URL also escapes structural separators such as :, /, ?, and &.",
      },
      {
        title: "Avoid accidental double encoding",
        description:
          "Encoding an existing % sequence turns the percent sign into %25.",
        example: "%2520",
      },
      {
        title: "Malformed sequences",
        description:
          "Incomplete or non-hexadecimal percent sequences and invalid UTF-8 byte sequences cannot be decoded.",
        example: "abc%2G",
      },
    ],
    relatedTools: [
      "json-formatter",
      "json-validator",
      "json-compare",
      "base64",
      "jwt-decoder",
    ],
    faq: [
      {
        question: "What is URL encoding?",
        answer:
          "URL encoding, or percent encoding, represents characters as URL-safe UTF-8 byte sequences such as %20 for a space.",
      },
      {
        question: "Is URL encoding encryption?",
        answer:
          "No. URL encoding is reversible and provides no confidentiality, authentication, password protection, or security.",
      },
      {
        question: "Why are spaces encoded as %20?",
        answer:
          "encodeURIComponent uses percent encoding for spaces. A plus sign for spaces belongs to form-style application/x-www-form-urlencoded data.",
      },
      {
        question:
          "What is the difference between URL component encoding and encoding a full URL?",
        answer:
          "Components are individual values or path pieces. Full URLs contain separators such as :, /, ?, and &, whose structural meaning should usually be preserved.",
      },
      {
        question: "Can URL encoding handle Unicode?",
        answer:
          "Yes. Browser-native component encoding converts Unicode text into UTF-8 percent sequences and decodes them back to text.",
      },
      {
        question: "What happens if the input is already encoded?",
        answer:
          "Encoding again turns percent signs into %25. Decode removes exactly one layer and leaves literal + signs unchanged. Choose the layer deliberately rather than repeatedly decoding unfamiliar data.",
      },
      {
        question: "Is my input uploaded?",
        answer:
          "No. Encoding and decoding happen entirely in your browser. Your input is never uploaded or sent to DevUtilsHub.",
      },
    ],
  },
  {
    slug: "jwt-decoder",
    title: "JWT Decoder",
    description:
      "Decode JWT headers, payloads, and claims locally with no uploads—signature not verified.",
    category: "authentication-developer",
    icon: "key",
    keywords: ["jwt", "token", "decode", "claims", "authentication"],
    featured: false,
    popular: true,
    browserOnly: true,
    availability: "available",
    badges: ["browser-only", "privacy-first"],
    examples: [
      {
        id: "basic-jwt",
        title: "Basic demonstration JWT",
        description: "Harmless sample subject and name claims.",
        input:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZW1vLXVzZXIiLCJuYW1lIjoiRGV2VXRpbHNIdWIgRGVtbyJ9.ZGVtby1zaWduYXR1cmU",
      },
      {
        id: "common-claims",
        title: "Common time claims",
        description: "Demonstrates issued-at and future expiration timestamps.",
        input:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZW1vLXVzZXIiLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6NDEwMjQ0NDgwMH0.ZGVtby1zaWduYXR1cmU",
      },
      {
        id: "expired-token",
        title: "Expired timestamp",
        description: "A demonstration payload with an expiration in the past.",
        input:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZW1vLXVzZXIiLCJleHAiOjE2MDAwMDAwMDB9.ZGVtby1zaWduYXR1cmU",
      },
      {
        id: "future-not-before",
        title: "Future not-before",
        description: "A demonstration payload that is not active yet.",
        input:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZW1vLXVzZXIiLCJuYmYiOjQxMDI0NDQ4MDB9.ZGVtby1zaWduYXR1cmU",
      },
      {
        id: "custom-claims",
        title: "Custom claims",
        description: "Nested, Boolean, null, Unicode, and emoji sample values.",
        input:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiZGV2ZWxvcGVyIiwibG9jYWxlIjoiaGktSU4iLCJtZXNzYWdlIjoi4KSo4KSu4KS44KWN4KSk4KWHIPCfkYsiLCJwcm9maWxlIjp7InRoZW1lIjoiZGFyayJ9LCJhY3RpdmUiOnRydWUsInNjb3JlIjpudWxsfQ.ZGVtby1zaWduYXR1cmU",
      },
      {
        id: "invalid-jwt",
        title: "Invalid JWT",
        description: "An intentionally malformed value for testing feedback.",
        input: "not-a-jwt",
        kind: "invalid",
      },
    ],
    commonMistakes: [
      {
        title: "Three sections",
        description:
          "This decoder supports three non-empty sections: header, payload and signature. It does not decrypt five-section JWE tokens or accept empty-signature unsecured tokens.",
        example: "header.payload.signature",
      },
      {
        title: "Base64URL, not Base64",
        description:
          "JWT sections use URL-safe characters and commonly omit padding.",
      },
      {
        title: "Encoded, not encrypted",
        description:
          "In supported three-section signed JWT-style tokens, header and payload contents can be decoded without a password or key. This does not describe encrypted JWE tokens.",
      },
      {
        title: "Decoding is not verification",
        description:
          "Readable claims are not proof that a token or its issuer is authentic.",
      },
      {
        title: "Signature not verified",
        description:
          "A signature only provides assurance after cryptographic verification by a trusted party.",
      },
      {
        title: "Unix time claims",
        description:
          "exp, iat, and nbf commonly contain Unix timestamps measured in seconds.",
      },
      {
        title: "Protect production tokens",
        description:
          "Avoid exposing live access tokens unless you understand the security implications.",
      },
    ],
    relatedTools: [
      "json-formatter",
      "json-validator",
      "base64",
      "url-encode-decode",
      "json-compare",
      "timestamp-converter",
    ],
    faq: [
      {
        question: "What is a JWT?",
        answer:
          "A JSON Web Token is a compact format for carrying JSON claims in Base64URL-encoded sections, often alongside a cryptographic signature.",
      },
      {
        question: "Can this tool verify a JWT?",
        answer:
          "No. DevUtilsHub only decodes and inspects the token. It does not verify the signature, issuer, audience, or trustworthiness.",
      },
      {
        question: "Is a JWT encrypted?",
        answer:
          "The supported three-section signed JWT-style tokens are encoded, not encrypted: anyone holding them can decode the header and payload. Encrypted five-section JWE tokens are different and cannot be decrypted here.",
      },
      {
        question: "What are the three parts of a JWT?",
        answer:
          "For this decoder, provide non-empty Base64URL header, payload and signature sections separated by dots, without a Bearer prefix. Header and payload must decode as JSON objects; a decodable signature is not a verified signature.",
      },
      {
        question: "What do exp, iat, and nbf mean?",
        answer:
          "exp is expiration, iat is issued-at and nbf is not-before time. This decoder interprets finite numeric values as Unix seconds; strings remain payload values. Time status uses your device clock and is not an authentication decision.",
      },
      {
        question: "Is my JWT uploaded?",
        answer:
          "No. Decoding happens entirely in your browser. The token is not uploaded or sent to DevUtilsHub.",
      },
      {
        question: "Should I paste a production access token here?",
        answer:
          "Avoid exposing production credentials unnecessarily. Browser-local processing reduces transmission risk but does not make sharing sensitive tokens consequence-free.",
      },
    ],
  },
  {
    slug: "uuid-generator",
    title: "UUID Generator",
    description:
      "Generate random UUID v4 identifiers locally with browser-native cryptography and no uploads.",
    category: "utilities",
    icon: "fingerprint",
    keywords: ["uuid", "uuid v4", "guid", "identifier", "random"],
    featured: false,
    popular: true,
    browserOnly: true,
    availability: "available",
    badges: ["browser-only", "privacy-first"],
    examples: [],
    commonMistakes: [
      {
        title: "Identifiers, not secrets",
        description:
          "UUIDs identify records and resources, but should not be treated as passwords or access tokens.",
      },
      {
        title: "Random UUID v4",
        description:
          "Illustrative pattern only: version 4 UUIDs use random bits rather than timestamps or sequential values.",
        example: "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx",
      },
      {
        title: "Collisions are negligible, not impossible",
        description:
          "UUID v4 has an enormous address space, making accidental collisions statistically negligible for ordinary use.",
      },
      {
        title: "No embedded metadata",
        description:
          "A UUID v4 does not encode a creation time, user identity, or database sequence.",
      },
      {
        title: "Not authentication",
        description:
          "Possessing or guessing an identifier must not grant authorization to protected data.",
      },
      {
        title: "Store the canonical text form",
        description:
          "The UUID below is illustrative only. The familiar lowercase 8-4-4-4-12 representation is portable across systems.",
        example: "550e8400-e29b-41d4-a716-446655440000",
      },
    ],
    relatedTools: [
      "json-formatter",
      "base64",
      "url-encode-decode",
      "jwt-decoder",
    ],
    faq: [
      {
        question: "What is a UUID?",
        answer:
          "A UUID is a 128-bit identifier designed to be unique across systems without requiring a central numbering service.",
      },
      {
        question: "Which UUID version does this tool generate?",
        answer:
          "This tool generates random UUID v4 with crypto.randomUUID() in supported secure contexts, normally HTTPS or localhost. It does not generate deterministic, namespace-based or version 7 UUIDs.",
      },
      {
        question: "Can two UUID v4 values collide?",
        answer:
          "A collision is theoretically possible, but the probability is statistically negligible for typical application workloads.",
      },
      {
        question: "Are UUIDs secure secrets?",
        answer:
          "No. UUIDs are identifiers, not passwords, authentication credentials, encryption, or authorization controls.",
      },
      {
        question: "Are UUIDs generated locally?",
        answer:
          "Yes. Generation happens through your browser's cryptographic API. No UUID request or generated value is sent to DevUtilsHub.",
      },
      {
        question: "Why can I generate up to 100 at once?",
        answer:
          "Batch generation is convenient for fixtures, test data, imports, and other workflows that need several independent identifiers.",
      },
    ],
  },
  {
    slug: "timestamp-converter",
    title: "Timestamp Converter",
    description:
      "Convert Unix timestamps in seconds or milliseconds to UTC and local date/time entirely in your browser.",
    category: "utilities",
    icon: "clock",
    keywords: [
      "timestamp",
      "unix time",
      "epoch",
      "date",
      "utc",
      "milliseconds",
    ],
    featured: false,
    popular: true,
    browserOnly: true,
    availability: "available",
    badges: ["browser-only", "privacy-first"],
    examples: [],
    commonMistakes: [
      {
        title: "Seconds vs milliseconds",
        description:
          "Unix timestamps commonly use seconds, while JavaScript Date uses milliseconds. Always confirm the unit.",
        example: "1704067200 s = 1704067200000 ms",
      },
      {
        title: "An instant, not a timezone",
        description:
          "A timestamp identifies one moment. UTC and local time are different displays of that same moment.",
      },
      {
        title: "Large numbers are normal",
        description:
          "Unix time is elapsed time since the epoch, so current values contain many digits.",
      },
      {
        title: "UTC date input",
        description:
          "Choosing UTC interprets the entered wall-clock value at offset +00:00, not in your browser timezone.",
      },
      {
        title: "Negative timestamps",
        description:
          "Values below zero represent instants before 1970-01-01T00:00:00Z.",
        example: "-1 s = 1969-12-31T23:59:59.000Z",
      },
      {
        title: "JavaScript Date range",
        description:
          "Timestamp input must resolve to whole milliseconds within the JavaScript Date range: -8,640,000,000,000,000 to +8,640,000,000,000,000 milliseconds inclusive.",
      },
      {
        title: "Fractional seconds",
        description:
          "A decimal seconds value can retain whole milliseconds: .123 means 123 milliseconds. Fractional milliseconds are rejected from the original decimal digits before numeric conversion; extra trailing zeros are allowed.",
      },
    ],
    relatedTools: [
      "uuid-generator",
      "json-formatter",
      "json-validator",
      "jwt-decoder",
      "base64",
      "url-encode-decode",
    ],
    faq: [
      {
        question: "What is a Unix timestamp?",
        answer:
          "A Unix timestamp measures elapsed time from 1970-01-01T00:00:00Z. It identifies an instant independently of how a timezone displays it.",
      },
      {
        question: "What is the difference between seconds and milliseconds?",
        answer:
          "Multiply seconds by 1,000 to obtain milliseconds. Choose the input unit explicitly. Decimal seconds can retain whole milliseconds; the calculation uses JavaScript numbers.",
      },
      {
        question: "What timezone does Unix time use?",
        answer:
          "Unix time is anchored to the UTC epoch but the numeric timestamp itself has no timezone. Timezones only affect its human-readable display.",
      },
      {
        question: "Can Unix timestamps be negative?",
        answer:
          "Yes. Negative values represent instants before the Unix epoch on 1970-01-01.",
      },
      {
        question: "Why does the same timestamp show different local times?",
        answer:
          "Each timezone applies its own offset and daylight-saving rules while preserving the same underlying instant.",
      },
      {
        question: "Does this tool send timestamps to a server?",
        answer:
          "No. Conversion, formatting, and current-time lookup all happen locally using your browser APIs.",
      },
      {
        question: "How accurate are timestamps?",
        answer:
          "JavaScript Date represents whole milliseconds. The converter checks the original decimal digits before numeric conversion and rejects values requiring fractional milliseconds instead of rounding them. Dates must be within the supported Date range. The current-time action depends on your device clock.",
      },
    ],
  },
  {
    slug: "hash-generator",
    title: "Hash Generator",
    seoTitle: "Hash Generator - SHA-256, SHA-1 & MD5",
    description:
      "Generate SHA-256, SHA-1, or MD5 hashes instantly in your browser.",
    category: "utilities",
    icon: "fingerprint",
    keywords: [
      "hash",
      "hash generator",
      "sha256",
      "sha-256",
      "sha1",
      "sha-1",
      "md5",
      "checksum",
    ],
    featured: false,
    popular: false,
    browserOnly: true,
    availability: "available",
    badges: ["browser-only", "no-upload"],
    examples: [
      {
        id: "hello-world",
        title: "Hello World",
        description: "A familiar greeting with SHA-256.",
        input: "Hello World",
        algorithm: "SHA-256",
      },
      {
        id: "devutilshub",
        title: "DevUtilsHub",
        description: "A harmless identifier with legacy SHA-1.",
        input: "DevUtilsHub",
        algorithm: "SHA-1",
      },
      {
        id: "short-sentence",
        title: "Short sentence",
        description: "A classic test sentence with legacy MD5.",
        input: "The quick brown fox jumps over the lazy dog.",
        algorithm: "MD5",
      },
      {
        id: "unicode",
        title: "Unicode & emoji",
        description:
          "UTF-8 text containing accents, non-Latin characters, and emoji.",
        input: "Café · नमस्ते · こんにちは 🌍",
        algorithm: "SHA-256",
      },
    ],
    commonMistakes: [
      {
        title: "What is hashing?",
        description:
          "Hashing turns data into a fixed-length digest. The same input and algorithm always produce the same hash; small changes generally produce very different outputs.",
      },
      {
        title: "Hashing vs encryption",
        description:
          "Cryptographic hashes are designed to be one-way and difficult to reverse. Encryption is designed to recover the original data with the appropriate key. A hash is not intended to be decrypted.",
      },
      {
        title: "Which algorithm should I use?",
        description:
          "SHA-256 is a modern general-purpose cryptographic hash for many integrity and fingerprinting uses. MD5 and SHA-1 are provided for legacy compatibility.",
      },
      {
        title: "Legacy algorithm warning",
        description:
          "SHA-1 is obsolete for modern security-sensitive applications. MD5 also has collision weaknesses and is unsuitable for modern security or password storage.",
      },
      {
        title: "Passwords need dedicated algorithms",
        description:
          "Do not store passwords with these general-purpose hashes. Use dedicated password-hashing or KDF algorithms such as Argon2, bcrypt, scrypt, or PBKDF2.",
      },
      {
        title: "Every byte matters",
        description:
          "Spaces, line endings, case and Unicode representation affect a digest. The tool hashes UTF-8 text currently in the field without additional trimming or Unicode normalization; browser textareas normalize line endings.",
      },
    ],
    relatedTools: [
      "base64",
      "jwt-decoder",
      "json-formatter",
      "url-encode-decode",
    ],
    faq: [
      {
        question: "What is a hash?",
        answer:
          "A hash is a fixed-length digest of input data. Hashes help fingerprint content and check integrity, and are also used within digital-signature systems. A plain hash alone does not prove authenticity.",
      },
      {
        question: "Is hashing the same as encryption?",
        answer:
          "No. Encryption is reversible with the appropriate key. A cryptographic hash is normally a one-way transformation and is not intended to be decrypted.",
      },
      {
        question: "Which hash algorithm should I use?",
        answer:
          "SHA-256 is the modern general-purpose choice among these options. Use SHA-1 and MD5 only for legacy compatibility, not modern security-sensitive applications. Passwords require dedicated password-hashing algorithms.",
      },
      {
        question: "Is MD5 secure?",
        answer:
          "MD5 has practical collision weaknesses and is inappropriate for modern security or password storage. It can still reproduce checksums required by older systems.",
      },
      {
        question: "Can a hash be reversed?",
        answer:
          "There is no decryption operation for a hash. However, predictable inputs can be guessed and hashed until a match is found, so hashing does not make a weak secret safe.",
      },
      {
        question: "Are my inputs uploaded to a server?",
        answer:
          "No. Text is encoded and hashed locally in your browser, with no upload or external hashing service. Avoid pasting passwords, API keys, private keys, tokens, or other secrets into online tools.",
      },
    ],
  },
];

export const availableTools = tools.filter(
  (tool) => tool.availability === "available",
);
export const featuredTools = availableTools.filter((tool) => tool.featured);
export const popularTools = availableTools.filter((tool) => tool.popular);

export function getToolBySlug(slug: string) {
  return tools.find((tool) => tool.slug === slug);
}
