# Stage 3, Batch 1: JSON content accuracy

Scope: JSON Formatter, JSON Validator and JSON Compare. Tool processing logic, metadata identities, analytics and the other six tools are unchanged.

The server-rendered guide adds practical steps, visible worked input/output examples and shared browser-limit guidance. Existing interactive example loaders and the design system remain in place. Registry FAQs now qualify parsing, serialization, numeric precision, duplicate keys and comparison behavior without expanding into repetitive FAQ lists.

The worked outputs are explicit content, not calculations performed during rendering. Unit tests compare those published outputs with the existing tool helpers. E2E tests check server rendering, mobile width and representative workspace results. Existing full-suite accessibility and tool coverage still apply.

## Remaining implementation issue

The prior read-only audit passed a document containing 10,000 nested arrays through the existing helpers in memory. Formatter serialization, Validator preview serialization and recursive comparison each raised RangeError. This is an observed test case, not a guaranteed maximum: thresholds vary by browser, engine, input shape and environment.

This batch only discloses browser/implementation limits. It does not add input caps, change parsers, catch serialization/recursion exceptions or fix the underlying error-handling problem. A separate robustness change should evaluate bounded processing and graceful failure, with focused regression tests. No deliberate browser-crash test was added to the content suite.

## Validation

Run format:check, lint, typecheck, test:unit, build, test:e2e:built, test:e2e:analytics and git diff --check. The analytics runner restores a normal production build after its synthetic-ID tests. Reports and logs must remain outside committed source.

## AdSense Batch 2 follow-up

The historical limitations described above were reproduced and addressed in the separate technical-reliability batch. JSON processing now checks an application limit of 1,000 container levels and reports recoverable errors. Timestamp conversion checks exact decimal input before numeric conversion, rejecting fractional milliseconds rather than silently rounding. The timestamp worked example and FAQ now reflect that behavior. See TECHNICAL_RELIABILITY.md for scope, evidence and remaining limits.
