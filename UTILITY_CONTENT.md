# Stage 3, Batch 3: UUID, timestamp and hash content

Scope: UUID Generator, Timestamp Converter and Hash Generator. All Batch 1 and Batch 2 guides, examples and tests remain. Processing helpers, dependencies, analytics, consent, privacy and metadata identities are unchanged.

Static server-rendered guides reuse ToolWorkedExamples without changing its JSON or encoding/JWT defaults. UUID content labels all static samples as illustrative; real generation stays random v4. The walkthrough covers 1/10/100 quantities, individual/list copying, uuids.txt downloads and batch replacement. Secure-context requirements and unsupported UUID variants are explicit.

Timestamp examples cover explicit units, millisecond outputs, number-parsing limits, UTC versus local interpretation, and observed America/New_York DST behavior. Asia/Kolkata and New York are browser environments used in tests, not tool timezone-picker options. ISO output retains milliseconds; the compact UTC row omits them. The Date timestamp range and four-digit date-input parser are distinguished. Current-time controls use the device clock. The Recent timestamp preset is renamed 2024 UTC example; its ID, value, unit and all other presets are preserved.

Hash content describes UTF-8 text in the field, not original file bytes or streaming file hashing. It covers the exact 5,242,880-byte limit, textarea line endings, whitespace, Unicode representations and terminal-added newlines. SHA-256/SHA-1 use Web Crypto; MD5 retains the bundled implementation and all legacy/security warnings.

Unit tests compare static examples with the actual helpers and independent Node hash references, exercise Date boundaries and the exact hash limit with ASCII and multibyte text for every algorithm. UUID fixtures use the existing helper injection seam only to verify an explicitly illustrative format. Named local-date examples are verified in real Chromium timezone contexts rather than changing global unit-test timezones.

E2E tests verify complete initial HTML, mobile width, actual workspace results/rejections, UUID copy/download/replacement, local timezone and DST cases, browser textarea newline normalization, and exact UTF-8 size boundaries. The original external-request guard remains active.

Run format:check, lint, typecheck, test:unit, build, test:e2e:built, test:e2e:analytics and git diff --check. The analytics runner restores a normal production build after synthetic-ID tests. Generated reports remain ignored.

The pre-existing deeply nested JSON RangeError remains outside this content-only batch. Timestamp numeric parsing can also round an overly precise input before the fractional-millisecond check (1704067200.1230001 resolves to .123 seconds); this is now disclosed with a worked example, not fixed by changing the helper. No parser, generation, hashing or conversion behavior was changed.

## AdSense Batch 2 follow-up

The historical limitations described above were reproduced and addressed in the separate technical-reliability batch. JSON processing now checks an application limit of 1,000 container levels and reports recoverable errors. Timestamp conversion checks exact decimal input before numeric conversion, rejecting fractional milliseconds rather than silently rounding. The timestamp worked example and FAQ now reflect that behavior. See TECHNICAL_RELIABILITY.md for scope, evidence and remaining limits.
