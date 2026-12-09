import { measurementId } from "./analytics-policy";

// Cookie identity includes domain and path. Never try shared parent domains:
// on Vercel, vercel.app and sibling projects are outside this application.
export function analyticsCookieExpirations(
  cookieHeader: string,
  hostname: string,
  id: string | undefined,
) {
  const stream = measurementId(id)?.slice(2);
  const names = new Set(
    cookieHeader
      .split(";")
      .map((cookie) => cookie.trim().split("=", 1)[0])
      .filter(
        (name) =>
          /^duh_ga(?:_|$)/.test(name) ||
          (stream && (name === "_ga" || name === "_ga_" + stream)),
      ),
  );
  const domains = [""];
  if (/^[a-z0-9.-]+$/i.test(hostname))
    domains.push(" Domain=" + hostname + ";");

  return [...names].flatMap((name) =>
    domains.map(
      (domain) => name + "=; Max-Age=0; Path=/;" + domain + " SameSite=Lax",
    ),
  );
}
