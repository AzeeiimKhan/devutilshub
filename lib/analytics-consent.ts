import type { AnalyticsConsent } from "./analytics-policy";

export const analyticsConsentKey = "devutilshub.analytics-consent.v1";
export const analyticsDeniedSessionKey = "devutilshub.analytics-denied.v1";
const storageCheckKey = "devutilshub.analytics-storage-check.v1";

export type ConsentStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

function isWritable(storage: ConsentStorage) {
  try {
    // Probe a separate, application-owned key; never overwrite a consent choice.
    storage.setItem(storageCheckKey, "1");
    const written = storage.getItem(storageCheckKey) === "1";
    storage.removeItem(storageCheckKey);
    return written;
  } catch {
    return false;
  }
}

export function readStoredConsent(
  shared: ConsentStorage | null,
  session: ConsentStorage | null,
): AnalyticsConsent | null {
  try {
    if (session?.getItem(analyticsDeniedSessionKey) === "denied")
      return "denied";
    const stored = shared?.getItem(analyticsConsentKey);
    if (stored === "denied") return "denied";
    if (stored !== "granted") return null;
    // A readable old grant is insufficient when rejection cannot be persisted.
    if (!shared || !session || !isWritable(shared) || !isWritable(session)) {
      return "denied";
    }
    return "granted";
  } catch {
    return null;
  }
}

export function rememberSessionDenial(session: ConsentStorage | null) {
  try {
    session?.setItem(analyticsDeniedSessionKey, "denied");
  } catch {
    // The in-memory denial and removal of an old shared grant still apply.
  }
}

export function clearSessionDenial(session: ConsentStorage | null) {
  try {
    session?.removeItem(analyticsDeniedSessionKey);
  } catch {
    // A marker that cannot be removed remains a conservative denial on reload.
  }
}

export function writeStoredConsent(
  value: AnalyticsConsent,
  shared: ConsentStorage | null,
  session: ConsentStorage | null,
) {
  if (value === "denied") rememberSessionDenial(session);
  else clearSessionDenial(session);

  try {
    shared?.setItem(analyticsConsentKey, value);
    if (
      value === "denied" &&
      shared?.getItem(analyticsConsentKey) === "granted"
    ) {
      shared.removeItem(analyticsConsentKey);
    }
    return shared?.getItem(analyticsConsentKey) === value;
  } catch {
    if (value === "denied") {
      try {
        shared?.removeItem(analyticsConsentKey);
      } catch {
        // The session marker and saved-grant writability checks fail closed.
      }
    }
    return false;
  }
}
