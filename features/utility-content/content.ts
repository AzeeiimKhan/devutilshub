import type { ToolWorkedExample } from "@/types/tool";
import type {
  TimestampUnit,
  DateInputTimezone,
} from "@/features/timestamp-converter/lib/timestamp-converter";
import type { HashAlgorithm } from "@/features/hash-generator/lib/hash-generator";

export const utilitySlugs = [
  "uuid-generator",
  "timestamp-converter",
  "hash-generator",
] as const;
export type UtilitySlug = (typeof utilitySlugs)[number];

type TimestampExample = ToolWorkedExample &
  (
    | { mode: "timestamp"; unit: TimestampUnit; outcome: "success" | "error" }
    | {
        mode: "date";
        timezone: DateInputTimezone;
        browserTimezone: string;
        outcome: "success" | "error";
        resultField: "seconds" | "iso";
      }
  );

export const uuidIllustration: ToolWorkedExample = {
  id: "uuid-illustration",
  title: "An illustrative UUID v4",
  description:
    "Illustrative only: this sample shows the format, not a result you should expect Generate to reproduce. Real results are random.",
  input: "Quantity: 1",
  outputLabel: "Illustrative format only",
  output: "550e8400-e29b-41d4-a716-446655440000",
};

export const timestampExamples: TimestampExample[] = [
  {
    id: "whole-seconds",
    title: "A whole-second timestamp",
    description: "Choose Timestamp to date and seconds.",
    input: "1704067200",
    mode: "timestamp",
    unit: "seconds",
    outcome: "success",
    outputLabel: "ISO 8601 (UTC)",
    output: "2024-01-01T00:00:00.000Z",
  },
  {
    id: "whole-milliseconds",
    title: "The same instant in milliseconds",
    description:
      "Choose milliseconds explicitly; the tool does not infer the unit.",
    input: "1704067200000",
    mode: "timestamp",
    unit: "milliseconds",
    outcome: "success",
    outputLabel: "ISO 8601 (UTC)",
    output: "2024-01-01T00:00:00.000Z",
  },
  {
    id: "fractional-seconds",
    title: "Preserve 123 milliseconds",
    description: "A decimal seconds value can represent an exact millisecond.",
    input: "1704067200.123",
    mode: "timestamp",
    unit: "seconds",
    outcome: "success",
    outputLabel: "ISO 8601 (UTC)",
    output: "2024-01-01T00:00:00.123Z",
  },
  {
    id: "sub-millisecond",
    title: "A fractional-millisecond value is rejected",
    description: "1.2345 seconds would require preserving 1234.5 milliseconds.",
    input: "1.2345",
    mode: "timestamp",
    unit: "seconds",
    outcome: "error",
    outputLabel: "Conversion error",
    output:
      "This value is more precise than one millisecond, which JavaScript Date cannot preserve.",
  },
  {
    id: "number-rounding",
    title: "Extra fractional-millisecond digits are rejected",
    description:
      "The original decimal digits are checked before numeric conversion. This input requires fractional milliseconds and is rejected rather than silently rounded.",
    input: "1704067200.1230001",
    mode: "timestamp",
    unit: "seconds",
    outcome: "error",
    outputLabel: "Conversion error",
    output:
      "This value is more precise than one millisecond, which JavaScript Date cannot preserve.",
  },
  {
    id: "utc-date",
    title: "Interpret a date as UTC",
    description:
      "Choose Date to timestamp, enter the date/time and select UTC.",
    input: "2024-01-01T00:00:00.123",
    mode: "date",
    timezone: "utc",
    browserTimezone: "Asia/Kolkata",
    outcome: "success",
    resultField: "seconds",
    outputLabel: "Unix seconds (UTC interpretation)",
    output: "1704067200.123",
  },
  {
    id: "kolkata-date",
    title: "Interpret the same date in Kolkata",
    description:
      "Choose Local time in a browser using Asia/Kolkata. This zone is an example environment, not a selectable tool setting.",
    input: "2024-01-01T00:00:00.123",
    mode: "date",
    timezone: "local",
    browserTimezone: "Asia/Kolkata",
    outcome: "success",
    resultField: "seconds",
    outputLabel: "Unix seconds (Asia/Kolkata)",
    output: "1704047400.123",
  },
  {
    id: "new-york-gap",
    title: "A nonexistent New York local time",
    description:
      "Local time in America/New_York: the tested Chromium environment advances Date through the spring gap, and this tool rejects the changed wall-clock fields.",
    input: "2024-03-10T02:30",
    mode: "date",
    timezone: "local",
    browserTimezone: "America/New_York",
    outcome: "error",
    resultField: "iso",
    outputLabel: "Observed conversion error (Chromium)",
    output:
      "That local date and time is invalid or does not exist in your timezone.",
  },
  {
    id: "new-york-overlap",
    title: "An ambiguous New York local time",
    description:
      "Local time in America/New_York: the tested Chromium environment selects the earlier occurrence during the fall overlap. Confirm behavior in your target environment.",
    input: "2024-11-03T01:30",
    mode: "date",
    timezone: "local",
    browserTimezone: "America/New_York",
    outcome: "success",
    resultField: "iso",
    outputLabel: "Observed ISO 8601 (UTC), earlier occurrence",
    output: "2024-11-03T05:30:00.000Z",
  },
];

export const hashExamples: (ToolWorkedExample & {
  algorithm: HashAlgorithm;
})[] = [
  {
    id: "sha256-abc",
    title: "SHA-256 of abc",
    description: "Three UTF-8 bytes: 61 62 63. No trailing newline.",
    input: "abc",
    algorithm: "SHA-256",
    outputLabel: "SHA-256",
    output: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  },
  {
    id: "sha1-abc",
    title: "SHA-1 of abc (legacy)",
    description:
      "The same three bytes with legacy SHA-1; not a modern security recommendation.",
    input: "abc",
    algorithm: "SHA-1",
    outputLabel: "SHA-1",
    output: "a9993e364706816aba3e25717850c26c9cd0d89d",
  },
  {
    id: "md5-abc",
    title: "MD5 of abc (legacy)",
    description:
      "The same three bytes with legacy MD5; not suitable for security or password storage.",
    input: "abc",
    algorithm: "MD5",
    outputLabel: "MD5",
    output: "900150983cd24fb0d6963f7d28e17f72",
  },
  {
    id: "sha256-newline",
    title: "A newline changes the digest",
    description:
      "abc followed by one LF newline is four UTF-8 bytes: 61 62 63 0a. A terminal command that appends a newline hashes different text.",
    input: "abc\n",
    algorithm: "SHA-256",
    outputLabel: "SHA-256 (four bytes)",
    output: "edeaaff3f1774ad2888673770c6d64097e391bc362d7d6fb34982ddf0efd18cb",
  },
  {
    id: "unicode-composed",
    title: "A composed accented character",
    description:
      "U+00E9 is two UTF-8 bytes. Compare the next visually similar example.",
    input: "é",
    algorithm: "SHA-256",
    outputLabel: "SHA-256 (two bytes)",
    output: "4a99557e4033c3539de2eb65472017cad5f9557f7a0625a09f1c3f6e2ba69c4c",
  },
  {
    id: "unicode-decomposed",
    title: "A combining accent changes the bytes",
    description:
      "U+0065 followed by U+0301 is three UTF-8 bytes. The tool does not normalize it to U+00E9.",
    input: "e\u0301",
    algorithm: "SHA-256",
    outputLabel: "SHA-256 (three bytes)",
    output: "bf12767b0f2a56b2190075bae8169f656e3ce8d6357d4aff184bc6c7ea48f9f6",
  },
];

type Guide = {
  title: string;
  introduction: string;
  steps: string[];
  notes: { title: string; description: string }[];
  examplesTitle: string;
  exampleDescription: string;
  examples: ToolWorkedExample[];
};

export const utilityGuides: Record<UtilitySlug, Guide> = {
  "uuid-generator": {
    title: "Generate a batch, then save what you need",
    introduction:
      "Generate random UUID v4 identifiers with your browser's crypto.randomUUID(). This tool does not produce deterministic identifiers, namespace-based UUIDs or UUID v7.",
    steps: [
      "Choose Quantity 1, 10 or 100. Selecting a quantity changes the next batch size; it does not generate results by itself.",
      "Select Generate UUIDs, or the Generate button below the settings, to create the chosen number of UUIDs.",
      "Use Copy UUID next to an individual result, or Copy all to copy the complete newline-separated list.",
      "Choose Download to save the list as uuids.txt. Save a batch before generating again: each Generate action replaces the previous results.",
    ],
    notes: [
      {
        title: "Secure context and browser support",
        description:
          "crypto.randomUUID() requires a supported browser in a secure context, normally HTTPS or a trustworthy localhost origin. If the API is unavailable, this tool reports an error rather than supplying a fallback identifier.",
      },
      {
        title: "Random does not guarantee collision-free",
        description:
          "UUID v4 uses randomness. Collisions are possible, even though they are unlikely in ordinary workloads. Use appropriate uniqueness constraints where duplicate identifiers would matter. UUIDs do not provide authentication or authorization.",
      },
    ],
    examplesTitle: "Illustrative UUID format",
    exampleDescription:
      "This is a format illustration only. Generated values vary; the example is not a deterministic output or a credential.",
    examples: [uuidIllustration],
  },
  "timestamp-converter": {
    title: "Choose the unit and interpretation before converting",
    introduction:
      "A timestamp identifies an instant. A date/time without an offset is a wall-clock value that needs an interpretation. The same date fields can identify different instants in UTC and local time.",
    steps: [
      "For Timestamp to date, paste the number, choose seconds or milliseconds explicitly, then select Convert.",
      "For Date to timestamp, enter the date/time and choose UTC or Local time before converting.",
      "Inspect ISO 8601 (UTC), local time and numeric outputs. Use the adjacent Copy buttons for the representation you need.",
      "Use the 2024 UTC example preset for a fixed reference, or Use current time for a value from your device clock.",
    ],
    notes: [
      {
        title: "Seconds, milliseconds and ISO precision",
        description:
          "One second is 1,000 milliseconds. The original decimal or scientific-notation digits are checked before numeric conversion: values requiring fractional milliseconds are rejected instead of rounded. Trailing zero digits are accepted when the value is still a whole number of milliseconds. ISO 8601 (UTC) output retains three fractional-second digits, including .000; the shorter UTC row omits the fraction.",
      },
      {
        title: "Local means this browser's timezone",
        description:
          "Local time uses the timezone reported by your browser environment. There is no arbitrary timezone picker. The named-zone examples below describe test environments, not additional tool controls.",
      },
      {
        title: "Daylight-saving transitions need care",
        description:
          "Local date interpretation follows browser Date behavior and its timezone data. This tool checks that the resulting date still matches the entered fields, rejecting the demonstrated spring gap. The fall-overlap example records the earlier occurrence observed in Chromium; it is not a promise that every browser or environment handles every transition identically.",
      },
      {
        title: "Supported range and input format",
        description:
          "Timestamp inputs must map to whole milliseconds between -8,640,000,000,000,000 and +8,640,000,000,000,000 inclusive, the JavaScript Date range. The date-input parser accepts a four-digit year, not that entire timestamp range; browser date controls can impose further restrictions.",
      },
      {
        title: "Device clock versus supplied values",
        description:
          "Use current time and the Current time preset depend on your device clock; this tool does not synchronize it with a time server. Converting a supplied value does not depend on the current clock, though local displays and interpretation still depend on the browser's timezone settings and data.",
      },
    ],
    examplesTitle: "Worked timestamp examples",
    exampleDescription:
      "Units and interpretation are stated for every example. Local results assume the named browser timezone; the New York DST observations were verified in Chromium.",
    examples: timestampExamples,
  },
  "hash-generator": {
    title: "Hash the UTF-8 text currently in the field",
    introduction:
      "This tool hashes entered text, not arbitrary files or their original bytes. It has no streaming file-hashing interface. Spaces, line breaks and Unicode representation all affect the digest.",
    steps: [
      "Enter the text and choose SHA-256, SHA-1 or MD5. For the abc examples, enter exactly those three letters without a trailing newline.",
      "Select Generate Hash and inspect the algorithm, digest and UTF-8 byte count.",
      "Use Copy Hash or Download to save the result. The download contains the algorithm and digest, not your input text.",
    ],
    notes: [
      {
        title: "The limit is measured in UTF-8 bytes",
        description:
          "5 MiB means 5,242,880 UTF-8 bytes, not visible characters. Text at exactly the limit is accepted; text above it is rejected. A character may occupy several bytes. Empty input is rejected, but whitespace-only input is accepted and hashed.",
      },
      {
        title: "Browser APIs and the bundled algorithm",
        description:
          "SHA-256 and SHA-1 use Web Crypto, which must be available in the browser, normally over HTTPS or localhost. MD5 uses the existing bundled implementation and may work when Web Crypto is unavailable. MD5 and SHA-1 remain legacy choices with collision weaknesses; these general-purpose hashes are not password-hashing algorithms.",
      },
      {
        title: "What text is actually hashed?",
        description:
          "Browser textareas normalize line endings, so do not assume a pasted file's original CRLF bytes are retained. The helper encodes the text currently in the field as UTF-8, without additional trimming or Unicode normalization. A terminal-added newline changes both the byte count and hash.",
      },
      {
        title: "Similar appearance does not mean identical bytes",
        description:
          "An accented character can be represented as one code point or a base letter plus a combining accent. The two examples below can look alike but contain different UTF-8 bytes and yield different digests. Compare the actual text and encoding when reproducing a hash elsewhere.",
      },
    ],
    examplesTitle: "Worked text-hash examples",
    exampleDescription:
      "These lowercase hexadecimal digests use the exact displayed text. The newline and Unicode descriptions identify byte differences that may be hard to see.",
    examples: hashExamples,
  },
};

export function getUtilityGuide(slug: string) {
  return Object.hasOwn(utilityGuides, slug)
    ? utilityGuides[slug as UtilitySlug]
    : null;
}
