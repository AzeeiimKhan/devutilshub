# AdSense Batch 2: Technical reliability

Starting commit: a89e24bcea2ab203e5bd3eedc6c7aba7791ab7f9.

## Reproduced failures

Before changes, local helper probes at 10,000 nested arrays raised RangeError in Formatter format/minify, Validator preview and Compare recursion. An isolated Chromium probe could not stringify 4,000 nested arrays with indentation. Both environments handled 1,000 levels. These observations are environment-specific, not universal browser thresholds.

Timestamp conversion accepted 1704067200.1230001 and its negative by rounding to whole milliseconds. It also accepted 8640000000000000.1 milliseconds at the Date boundary, and underflowed 1e-999 seconds to zero.

## Changes

JSON processing uses an iterative depth check after syntax parsing, capped at 1,000 arrays/objects along any root-to-leaf path. Primitive roots have depth zero. This is an explicit product limit, chosen below the reproduced failures and retaining the existing 1,000-level regression case. It covers deep added/removed/type-changed comparison subtrees as well as recursion. Formatter's separate Validate action remains a syntax-only check. Processing failures are sanitized and distinguished from syntax errors. Inputs remain editable and a subsequent valid action recovers normally.

Timestamp conversion checks decimal/scientific-notation digits before numeric conversion. Nonzero fractional milliseconds are rejected, including values previously rounded or underflowed. Trailing zeros remain valid. Padding is bounded before allocation; exact inclusive Date bounds are checked before converting the bounded integer to Number. Existing date/local-time interpretation and presets are unchanged. The worked example and FAQ describe the corrected behavior.

## Remaining limits

No guarantee is made about maximum JSON byte size or processing time. Parsing still occurs synchronously in the browser; very wide or large inputs may consume substantial memory or block the UI. Fatal browser memory exhaustion cannot reliably be caught. The depth guard and exception handling address the reproduced nesting failures, not all resource-exhaustion cases. JSON numeric rounding and duplicate-key collapse are unchanged. Timestamp output still uses JavaScript Date, whole milliseconds, device time and browser timezone/DST behavior.

## Verification

Regression tests exercise both JSON container shapes, the exact depth boundary, beyond-limit failures, comparison subtree rendering/copying, syntax distinctions, sanitized unexpected failures, input preservation and recovery. Timestamp tests cover original failing values, signs, exponents, trailing zeros, underflow, exact Date bounds and an independent BigInt millisecond oracle. Standard E2E external-request and input-submission guards remain unchanged. Run format:check, lint, typecheck, test:unit, build, test:e2e:built, test:e2e:analytics and git diff --check. No production configuration, analytics, dependencies or backup worktrees are changed.
