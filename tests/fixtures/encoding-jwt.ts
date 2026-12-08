import { jwtExamples } from "@/features/encoding-jwt-content/content";

export function jwtFixture(
  payload: unknown,
  header: unknown = { alg: "HS256", typ: "JWT" },
) {
  const section = (value: unknown) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${section(header)}.${section(payload)}.ZGVtby1zaWduYXR1cmU`;
}

const [header, payload, signature] = jwtExamples[0].input.split(".");

export const jwtRejections = [
  {
    name: "missing header",
    input: `.${payload}.${signature}`,
    error: "Invalid JWT. The header section is missing.",
  },
  {
    name: "missing payload",
    input: `${header}..${signature}`,
    error: "Invalid JWT. The payload section is missing.",
  },
  {
    name: "unsecured empty signature",
    input: jwtFixture({}, { alg: "none" }).replace(/\.[^.]+$/, "."),
    error: "Invalid JWT. The signature section is missing.",
  },
  {
    name: "Bearer prefix",
    input: `Bearer ${jwtExamples[0].input}`,
    error: "Unable to decode the JWT header.",
  },
  {
    name: "five-section token",
    input: `${header}.${payload}.${signature}.iv.ciphertext`,
    error: "Invalid JWT. Expected three dot-separated sections.",
  },
  {
    name: "array header",
    input: jwtFixture({}, []),
    error: "JWT header must decode to a JSON object.",
  },
  {
    name: "primitive payload",
    input: jwtFixture(null),
    error: "JWT payload must decode to a JSON object.",
  },
  {
    name: "invalid signature encoding",
    input: `${header}.${payload}.%`,
    error: "The JWT signature section is not valid Base64URL.",
  },
];
