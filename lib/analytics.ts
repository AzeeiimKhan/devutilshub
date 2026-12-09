"use client";

import {
  analyticsPage,
  isAllowedAction,
  isAnalyticsHostAllowed,
  measurementId,
  type AnalyticsConsent,
} from "./analytics-policy";
import {
  analyticsConsentKey,
  clearSessionDenial,
  readStoredConsent,
  rememberSessionDenial,
  writeStoredConsent,
} from "./analytics-consent";

import { analyticsCookieExpirations } from "./analytics-cookies";

export { analyticsConsentKey } from "./analytics-consent";

declare global {
  interface Window {
    dataLayer?: IArguments[];
    gtag?: (...args: unknown[]) => void;
  }
}

const scriptId = "devutilshub-google-analytics";
const deniedAds = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};
const listeners = new Set<() => void>();
let id: string | undefined;
let consent: AnalyticsConsent | null = null;
let page: ReturnType<typeof analyticsPage> = null;
let lastPath: string | null = null;
let started = false;
let listeningForStorage = false;
let initialized = false;
let runtimeFailed = false;
let tagLoaded = false;
let pendingTag: HTMLScriptElement | null = null;
let withdrawalNotPersisted = false;

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribeToAnalytics(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAnalyticsConsent() {
  return consent;
}
export function getServerAnalyticsConsent() {
  return null;
}

function browserStorage(name: "localStorage" | "sessionStorage") {
  try {
    return window[name];
  } catch {
    return null;
  }
}

function readConsent() {
  return readStoredConsent(
    browserStorage("localStorage"),
    browserStorage("sessionStorage"),
  );
}

function bestEffort(action: () => void) {
  try {
    action();
  } catch {
    /* Optional SDK/storage cleanup must not affect tools. */
  }
}

function safely(action: () => void) {
  try {
    action();
  } catch {
    runtimeFailed = true;
    stop();
    bestEffort(notify);
  }
}

function disableFlag(value: boolean) {
  if (id)
    (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = value;
}

function clearAnalyticsCookies() {
  for (const expiration of analyticsCookieExpirations(
    document.cookie,
    window.location.hostname,
    id,
  )) {
    bestEffort(() => {
      document.cookie = expiration;
    });
  }
}

function emit(name: "page_view" | "tool_opened" | "tool_action", params = {}) {
  if (!started || consent !== "granted" || !page || !id) return;
  window.gtag?.("event", name, {
    send_to: id,
    page_location: page.location,
    page_title: page.title,
    page_referrer: "",
    ...params,
  });
}

function recordPage() {
  if (!started || consent !== "granted" || !page || page.path === lastPath)
    return;
  lastPath = page.path;
  // Also sanitize defaults for automatically generated GA session/engagement events.
  window.gtag?.("set", {
    page_location: page.location,
    page_title: page.title,
    page_referrer: "",
  });
  emit("page_view");
  if (page.tool) emit("tool_opened", { tool_name: page.tool });
}

function start() {
  if (started || runtimeFailed || consent !== "granted" || !id || !page) return;
  disableFlag(false);
  window.dataLayer ??= [];
  if (!window.gtag) {
    // Google's bootstrap expects Arguments objects. This is a fixed script:
    // no environment value, route, or user content is interpolated into it.
    const bootstrap = document.createElement("script");
    bootstrap.textContent =
      "window.gtag=function(){window.dataLayer.push(arguments);};";
    document.head.appendChild(bootstrap);
  }
  // Fail closed if an existing Content Security Policy blocks the bootstrap.
  if (!window.gtag) return;
  window.gtag("consent", "default", {
    ...deniedAds,
    analytics_storage: "denied",
  });
  // The real SDK applies global defaults during js startup, before the later
  // config command. Suppress its automatic page view and configure cookies
  // before startup, then send only our explicit allowlisted events.
  window.gtag("set", {
    send_page_view: false,
    cookie_prefix: "duh",
    cookie_domain: "none",
    cookie_flags: "SameSite=Lax;Secure",
    ignore_referrer: true,
    page_location: page.location,
    page_title: page.title,
    page_referrer: "",
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    // Deliberately discard campaign query parameters too.
    campaign_id: "",
    campaign_source: "",
    campaign_medium: "",
    campaign_name: "",
    campaign_term: "",
    campaign_content: "",
  });
  window.gtag("consent", "update", {
    ...deniedAds,
    analytics_storage: "granted",
  });
  window.gtag("js", new Date());
  window.gtag("config", id, {
    send_page_view: false,
    page_location: page.location,
    page_title: page.title,
    page_referrer: "",
    ignore_referrer: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_prefix: "duh",
    cookie_domain: "none",
    cookie_flags: "SameSite=Lax;Secure",
  });
  started = true;
  // An already executed SDK cannot be unloaded by removing its script node.
  // Reuse it on a fresh grant instead of loading it twice and replaying its queue.
  if (!tagLoaded && !pendingTag) {
    const script = document.createElement("script");
    script.id = scriptId;
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    pendingTag = script;
    script.onload = () => {
      tagLoaded = true;
      pendingTag = null;
      if (!started || consent !== "granted") bestEffort(() => script.remove());
    };
    script.onerror = () => {
      pendingTag = null;
      runtimeFailed = true;
      stop();
    };
    try {
      document.head.appendChild(script);
    } catch (error) {
      pendingTag = null;
      throw error;
    }
  }
  recordPage();
}

function stop() {
  started = false;
  lastPath = null;
  bestEffort(() => disableFlag(true));
  // Keep the array and any SDK push wrapper, but discard pending grants/events.
  bestEffort(() => {
    if (window.dataLayer) window.dataLayer.length = 0;
  });
  bestEffort(() =>
    window.gtag?.("consent", "update", {
      ...deniedAds,
      analytics_storage: "denied",
    }),
  );
  // Removing an in-flight script cannot reliably cancel its execution. Keep
  // ownership until it settles so rapid regrant cannot load a second SDK.
  if (!pendingTag)
    bestEffort(() => document.getElementById(scriptId)?.remove());
  bestEffort(clearAnalyticsCookies);
}

export function initializeAnalytics(
  value: string | undefined,
  enabled: boolean,
) {
  safely(() => {
    if (!enabled || !isAnalyticsHostAllowed(window.location.origin)) return;
    id = measurementId(value);
    if (!id) return;
    page = analyticsPage(window.location.pathname);
    // Re-mounts must not replace a current-page rejection with an old saved grant.
    if (!initialized) {
      consent = readConsent();
      initialized = true;
    }
    if (!listeningForStorage) {
      window.addEventListener("storage", (event) => {
        if (event.key !== analyticsConsentKey && event.key !== null) return;
        safely(() => {
          const shared = browserStorage("localStorage");
          const session = browserStorage("sessionStorage");
          if (event.storageArea !== shared) return;
          // A delayed old grant event must not undo a failed local withdrawal.
          if (withdrawalNotPersisted) {
            consent = "denied";
            stop();
            rememberSessionDenial(session);
            notify();
            return;
          }
          // A fresh, explicitly saved grant in another tab may replace its denial.
          if (
            event.newValue === "granted" &&
            shared?.getItem(analyticsConsentKey) === "granted"
          ) {
            clearSessionDenial(session);
          }
          consent = readConsent();
          if (consent === "granted") start();
          else {
            consent = "denied";
            stop();
            rememberSessionDenial(session);
          }
          notify();
        });
      });
      listeningForStorage = true;
    }
    // Install revocation handling even if the following SDK initialization fails.
    if (consent === "granted") start();
    else if (consent === "denied") stop();
    else bestEffort(() => disableFlag(true));
    notify();
  });
}

export function setAnalyticsConsent(value: AnalyticsConsent) {
  if (!id) return;
  safely(() => {
    consent = value;
    if (value === "denied") stop();
    const persisted = writeStoredConsent(
      value,
      browserStorage("localStorage"),
      browserStorage("sessionStorage"),
    );
    withdrawalNotPersisted = value === "denied" && !persisted;
    if (value === "granted") {
      runtimeFailed = false;
      start();
    }
    notify();
  });
}

export function trackPageView(pathname: string) {
  safely(() => {
    page = analyticsPage(pathname);
    if (!page) {
      // Do not let an unknown route (which could contain private text) reach GA.
      if (started) {
        stop();
      }
      return;
    }
    if (id && consent === "granted") start();
    recordPage();
  });
}

export function trackToolAction(tool: string, action: string) {
  if (!page || page.tool !== tool || !isAllowedAction(tool, action)) return;
  safely(() => {
    emit("tool_action", { tool_name: tool, action });
  });
}
