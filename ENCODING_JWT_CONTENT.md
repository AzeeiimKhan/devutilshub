# Stage 3, Batch 2: Encoding and JWT content

Scope: Base64 Encode/Decode, URL Encode/Decode and JWT Decoder. Batch 1 JSON content is retained. Processing helpers, dependencies, analytics, consent, privacy rules and metadata identities are unchanged.

Static server-rendered guides reuse the Batch 1 worked-example component with optional headings and descriptions. Its JSON defaults remain unchanged. Worked outputs and rejection messages are explicit content checked against the actual helpers; no user values or current time are evaluated during server rendering.

Base64 guidance distinguishes standard Base64 plus UTF-8 text from binary-file decoding and Base64URL. It covers whitespace, padding, canonical output, byte-based overhead and Unicode. Repeated encryption warnings are consolidated while retaining the explanation that Base64 provides no confidentiality or password protection. The URL-like preset uses example.com.

URL guidance documents component encoding, literal plus signs, one-layer decoding, malformed UTF-8 and the lack of full-URL parsing, form-body parsing or HTML sanitization. The query walkthrough uses example.com and encodes only the parameter value.

JWT guidance documents the actual three-section input requirements and unsupported JWE, Bearer and unsecured empty-signature forms. Worked time excerpts use stable UTC ISO dates without claiming verification. Workspace dates use the device timezone, time statuses use the device clock at decode time, and string date claims are not interpreted. All existing signature and production-token warnings remain. Related tools now include Timestamp Converter.

Unit tests verify every published output/rejection, canonical Base64 behavior, whitespace, JavaScript punctuation behavior, JWT input restrictions, numeric/string/date-range handling and clock-dependent statuses. E2E coverage checks complete initial HTML code blocks, 320px layout, actual workspace outputs/errors, copy/download behavior and the Timestamp Converter link. All tests retain the existing external-request guard.

Run format:check, lint, typecheck, test:unit, build, test:e2e:built, test:e2e:analytics and git diff --check. Generated reports are ignored. The analytics runner uses isolated synthetic identifiers and restores the normal production build.

The pre-existing JSON deep-nesting RangeError remains documented in JSON_CONTENT.md and is outside this content-only batch. No processing limits or exception handling were changed.
