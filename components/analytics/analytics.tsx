"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { measurementId, type AnalyticsConsent } from "@/lib/analytics-policy";
import {
  getAnalyticsConsent,
  getServerAnalyticsConsent,
  initializeAnalytics,
  setAnalyticsConsent,
  subscribeToAnalytics,
  trackPageView,
} from "@/lib/analytics";

export function Analytics({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  const id = measurementId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);
  const consent = useSyncExternalStore(
    subscribeToAnalytics,
    getAnalyticsConsent,
    getServerAnalyticsConsent,
  );
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    initializeAnalytics(id, enabled);
  }, [id, enabled]);
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  if (!enabled || !id) return null;

  function choose(value: AnalyticsConsent) {
    setAnalyticsConsent(value);
    setEditing(false);
  }

  return (
    <section
      className="border-border border-t"
      aria-label="Analytics preferences"
    >
      <div className="container-shell py-5">
        {consent === null || editing ? (
          <div className="max-w-3xl space-y-3">
            <h2 className="text-sm font-semibold">Optional usage analytics</h2>
            <p className="text-muted-foreground text-sm leading-6">
              With your permission, Google Analytics uses cookies to measure
              page visits and named tool actions, along with device and
              connection information. Tool inputs, outputs, searches and copied
              content are excluded from our events. Advertising features are
              disabled. You can reject analytics and keep using every tool.
            </p>
            <p className="text-muted-foreground text-sm leading-6">
              Your choice is stored in this browser. You can change it here at
              any time. Withdrawing consent stops analytics without reloading
              the page or clearing your tool work. See{" "}
              <a
                className="text-primary underline"
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noreferrer"
              >
                Google’s Privacy Policy
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => choose("denied")}
              >
                Reject analytics
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => choose("granted")}
              >
                Allow analytics
              </Button>
              {consent !== null ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <p className="text-muted-foreground">
              Analytics {consent === "granted" ? "enabled" : "disabled"}.
            </p>
            <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
              Analytics preferences
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
