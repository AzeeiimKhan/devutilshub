import type { ToolWorkedExample } from "@/types/tool";

export const jsonSlugs = [
  "json-formatter",
  "json-validator",
  "json-compare",
] as const;
export type JsonSlug = (typeof jsonSlugs)[number];

type JsonGuide = {
  title: string;
  introduction: string;
  steps: string[];
  notes: { title: string; description: string }[];
  examples: ToolWorkedExample[];
};

export const jsonGuides: Record<JsonSlug, JsonGuide> = {
  "json-formatter": {
    title: "Format JSON with the parsing rules in mind",
    introduction:
      "Formatting and minifying both parse your text with JavaScript JSON.parse, then serialize the resulting values. This is not a lossless whitespace-only edit.",
    steps: [
      "Paste the original JSON into the input panel. Keep a copy of the source when exact numbers or original bytes matter.",
      "Choose Format for two-space indentation, or Minify for compact output. Both actions use the same parsing rules.",
      "Inspect the result, especially large identifiers, duplicate keys and numeric values. Formatting does not check your application's rules.",
      "Use Copy or Download to save the output. The input remains available for comparison with your source.",
    ],
    notes: [
      {
        title: "Precision and duplicate keys",
        description:
          "Large numbers can lose precision during parsing. Duplicate object keys collapse to the last value. Identifiers requiring exact digits should be represented as strings at the original data source; quoting an already rounded result cannot recover lost digits.",
      },
      {
        title: "Number representations can change",
        description:
          "A number written as 1.0 can serialize as 1, and negative zero can serialize as zero. The syntactically valid number 1e400 exceeds the browser number range: it parses as Infinity and serializes as null.",
      },
      {
        title: "Not JSON canonicalization",
        description:
          "Formatting and minifying do not implement a JSON canonicalization scheme for digital signatures or checksums. Rewriting JSON changes its bytes; do not assume a signature or digest of the original text will remain valid.",
      },
    ],
    examples: [
      {
        id: "large-integer",
        title: "Large identifier loses precision",
        description:
          "Preserve exact identifier digits as a string at the source.",
        input: '{"id":9007199254740993}',
        outputLabel: "Minify output",
        output: '{"id":9007199254740992}',
      },
      {
        id: "duplicate-keys",
        title: "Duplicate keys collapse",
        description:
          "Only the last value for the same object key survives parsing.",
        input: '{"a":1,"a":2}',
        outputLabel: "Minify output",
        output: '{"a":2}',
      },
      {
        id: "numeric-overflow",
        title: "An oversized exponent becomes null",
        description:
          "Valid numeric syntax does not guarantee a representable browser number.",
        input: '{"n":1e400}',
        outputLabel: "Minify output",
        output: '{"n":null}',
      },
      {
        id: "number-representation",
        title: "Numeric spelling is rewritten",
        description:
          "The serializer does not retain a decimal suffix or negative zero.",
        input: '{"n":1.0,"zero":-0}',
        outputLabel: "Minify output",
        output: '{"n":1,"zero":0}',
      },
    ],
  },
  "json-validator": {
    title: "Understand what a successful syntax check means",
    introduction:
      "This tool checks whether the text follows JSON syntax. A successful result is not a guarantee that the data is correct for your application or that every numeric value has been preserved exactly.",
    steps: [
      "Paste the JSON and choose Validate, or press Ctrl/Command + Enter.",
      "For invalid syntax, inspect the error and any available line or column. Parser messages and location availability depend on the browser.",
      "For valid syntax, inspect the root type, root property or item count, nesting depth and parsed preview.",
      "Use Copy to copy the preview or error details. The preview is serialized from parsed values, rather than a preserved copy of the original text.",
    ],
    notes: [
      {
        title: "Syntax versus application validation",
        description:
          "JSON syntax validation checks quotes, commas, values and delimiters. JSON Schema validation checks data against a schema. Required-field validation checks that particular fields exist; business-rule validation checks rules such as an end date being after a start date. This tool performs only the syntax check, not those schema, required-field or business-rule checks.",
      },
      {
        title: "Primitive roots are valid JSON",
        description:
          "The root may be an object, array, string, number, boolean or null. Objects and arrays are not the only valid documents. A primitive root has nesting depth 0 and no root property or item count.",
      },
      {
        title: "Read the structure summary",
        description:
          "Root properties counts only the object's immediate keys; root items counts only an array's immediate elements. Nesting depth counts object and array containers, starting at 1 for a container root. It is not a count of every value in the document.",
      },
      {
        title: "A parsed preview has parsing limits",
        description:
          "Large numbers can round, duplicate keys are not flagged and collapse to their last value, and an oversized exponent such as 1e400 can appear as null in the preview. Represent exact-digit identifiers as strings at the original data source. Syntax acceptance does not establish exact numeric preservation.",
      },
    ],
    examples: [
      {
        id: "primitive-null",
        title: "A primitive root",
        description: "Null is a complete JSON value.",
        input: "null",
        outputLabel: "Expected validation",
        output:
          "Valid JSON\nRoot type: Null\nNesting depth: 0\nNo root property or item count",
      },
      {
        id: "nested-structure",
        title: "Count containers, not every value",
        description:
          "The root object contains an array containing another object.",
        input: '{"items":[1,{"ok":true}]}',
        outputLabel: "Expected validation",
        output:
          "Valid JSON\nRoot type: Object\nRoot properties: 1\nNesting depth: 3",
      },
      {
        id: "invalid-array-comma",
        title: "A trailing array comma",
        description:
          "The extra comma is invalid; the parser's detailed error text may vary.",
        input: '{"items":[1,2,]}',
        outputLabel: "Expected validation",
        output: "Invalid JSON syntax",
      },
    ],
  },
  "json-compare": {
    title: "Read differences from the original to the target",
    introduction:
      "Comparison runs after JavaScript JSON parsing. It compares parsed values, not the original numeric spelling, whitespace or object-key order.",
    steps: [
      "Paste the original document into JSON A and the target document into JSON B.",
      "Choose Compare. Both inputs must have valid JSON syntax.",
      "Read paths and change labels from A toward B. Added means present in B but missing in A; removed means present in A but missing in B.",
      "Use Swap to reverse the direction, then compare again. Copy result copies the current comparison report.",
    ],
    notes: [
      {
        title: "Different source numbers can compare as equal",
        description:
          "Large numbers can lose precision before comparison begins. The two identifier inputs shown below parse to the same number and produce no differences. Duplicate keys also collapse during parsing. Represent exact-digit identifiers as strings at the original data source.",
      },
      {
        title: "Array positions are significant",
        description:
          "Array elements are compared at the same zero-based index. Inserting an item at the beginning can create several changed paths and an addition at the end. Move detection and matching array objects by an identifier are not supported.",
      },
      {
        title: "Missing values and types matter",
        description:
          'A missing property is different from a property whose value is null. The number 1 is different from the string "1". Swapping A and B exchanges additions and removals, and reverses before and after values for changed paths.',
      },
    ],
    examples: [
      {
        id: "parsed-precision",
        title: "Different numbers, equal parsed values",
        description:
          "No differences means equality after parsing; it does not prove the original digits were preserved.",
        input: '{"id":9007199254740992}',
        secondaryInput: '{"id":9007199254740993}',
        outputLabel: "Parsed comparison result",
        output: "JSON documents are identical.",
      },
      {
        id: "array-insertion",
        title: "An insertion shifts array indexes",
        description:
          "Expected result: 2 changed, 1 added. The tool does not identify this as a move.",
        input: '{"items":["A","B"]}',
        secondaryInput: '{"items":["X","A","B"]}',
        outputLabel: "Comparison report",
        output:
          '3 differences · 1 added · 0 removed · 2 changed\n\nCHANGED\nitems[0]\n"A" → "X"\n\nCHANGED\nitems[1]\n"B" → "A"\n\nADDED\nitems[2]\n+ "B"',
      },
      {
        id: "missing-null",
        title: "Missing is different from null",
        description:
          "The target adds a property, even though its value is null.",
        input: "{}",
        secondaryInput: '{"k":null}',
        outputLabel: "Comparison report",
        output:
          "1 difference · 1 added · 0 removed · 0 changed\n\nADDED\nk\n+ null",
      },
      {
        id: "number-string",
        title: "Number and string types differ",
        description:
          "A numeric value is not equal to text containing the same digit.",
        input: '{"n":1}',
        secondaryInput: '{"n":"1"}',
        outputLabel: "Comparison report",
        output:
          '1 difference · 0 added · 0 removed · 1 changed\n\nCHANGED\nn\n1 → "1"',
      },
    ],
  },
};

export function getJsonGuide(slug: string) {
  return Object.hasOwn(jsonGuides, slug) ? jsonGuides[slug as JsonSlug] : null;
}
