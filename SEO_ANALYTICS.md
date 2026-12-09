# SEO and analytics foundation

## Production origin and search metadata

The single approved origin is `https://devutilshub-gamma.vercel.app` in
`metadata/site.ts`. It is deliberately not inferred from `Host`, `VERCEL_URL`,
preview deployment names, or query parameters. Update it deliberately when a
custom domain is adopted, alongside domain redirects and Search Console settings.

The homepage and all nine published tools have absolute self-referencing
canonicals, matching Open Graph URLs, distinct titles/descriptions, and Twitter
cards. `/social-image` is a statically generated 1200 × 630 PNG using the existing
icon and color palette. Its generation uses no external image/font service.

`/sitemap.xml` contains exactly those ten published content URLs. It excludes
404s, the image route, future policy pages, and URL parameters. No artificial
modification dates or change frequencies are emitted. `/robots.txt` allows
crawling and references the production sitemap.

## Vercel indexing

When `VERCEL_ENV` is set to anything other than `production`, page metadata and
all response headers specify `noindex, nofollow`, and analytics is disabled.
Canonicals and sitemap entries still use production. Crawlers remain allowed to
fetch pages so they can discover the noindex directives. Local builds without
`VERCEL_ENV` remain indexable for production-output tests.

Vercel also automatically adds `X-Robots-Tag: noindex` to standard preview URLs
and unique production deployment URLs. Its documentation notes exceptions for
custom branch domains; the application header is an additional safeguard.
Noindex is not access control. Existing deployment protection should remain on.
No Vercel project settings were changed as part of this implementation.

After an approved deployment, inspect headers on both the production alias and
an actual preview. Production must not inherit noindex; previews must have it.
Also inspect canonical URLs, robots and sitemap output on both. Do not promote
a preview-built artifact without rebuilding with production environment values.

Reference: <https://vercel.com/docs/headers/response-headers#x-robots-tag>.

## Google Search Console manual setup

1. Add a URL-prefix property for `https://devutilshub-gamma.vercel.app/`.
   This Vercel subdomain does not give the project owner control of vercel.app DNS.
2. Choose HTML-tag verification and copy only the `content` value supplied by
   Google into `GOOGLE_SITE_VERIFICATION`, scoped to Vercel Production.
3. After an approved deployment/rebuild, inspect the homepage verification meta
   tag, then complete verification in Search Console. Keep the variable afterward.
4. Submit `https://devutilshub-gamma.vercel.app/sitemap.xml` and use URL Inspection
   for the homepage and representative tools. Monitor indexing and search queries.

The variable is optional and is a public verification value, not an API secret.
No tag is emitted when it is empty. No token is fabricated in `.env.example`.

Reference: <https://support.google.com/webmasters/answer/9008080>.

## Optional GA4 setup — complete before setting a real ID

1. Create/select a GA4 property and web stream for the approved origin.
2. Turn **Enhanced Measurement off for this stream**, including automatic form,
   search, download, outbound-click, scroll and history-based page-view collection.
   We send page views manually; automatic collection could duplicate them or
   capture information beyond our allowlist. Recheck this when stream settings change.
3. Keep Google Signals, user-provided data collection, cross-domain measurement,
   advertising personalization and Google Ads linking off for this initial setup.
   Do not add a second tag through GTM, Vercel integrations, or other scripts.
4. Publish an accurate operator privacy policy describing Google Analytics,
   consent, host/request metadata, vendors and retention. Choose appropriate GA4
   retention, access and data-sharing settings. The small consent notice provided
   here does not replace that policy or a jurisdiction-specific review.
5. Set the real public `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel **Production only**.
   Leave it empty in previews. A build is required because Next.js inlines it.
6. After an approved deployment, test explicit rejection, acceptance and withdrawal.
   Inspect actual Google network payloads with synthetic data and GA4 Realtime or
   a separately enabled temporary DebugView session. Confirm one page view per
   navigation and no input, result, query, fragment, referrer or search content.

Without a valid ID, no analytics UI, Google script, analytics storage access or
events are enabled. Malformed IDs fail closed. Runtime hosts other than the
approved production origin and explicit HTTP localhost development are blocked.

### Consent and withdrawal

The SDK js startup command can initialize its destination before a later scoped
config command is processed. Global send_page_view:false, clean page defaults and
cookie settings must therefore precede js startup. Scoped config also retains
send_page_view:false; explicit application page views remain enabled. A controlled
real-SDK test separated startup from the manual event: the old order emitted a
startup page view plus the manual hit; pre-startup globals emitted only the manual
hit and applied the intended secure, host-only duh cookies.

The footer-level notice offers equally styled Allow and Reject buttons. Nothing
is preselected, and no Google script or cookieless ping is sent before a grant.
Rejecting does not limit tool access. A versioned localStorage entry remembers
only `granted` or `denied`; failure to read storage never implies consent.
A separate sessionStorage denial marker takes precedence over a stale saved
grant. Saved grants are restored only when both stores pass a small write/read/
remove check on an application-owned probe key. Explicit current-page consent
still works when storage is unavailable.

This uses basic consent gating: Google is loaded only after consent. Analytics
storage is granted then; `ad_storage`, `ad_user_data`, and `ad_personalization`
remain denied. The preferences control remains available after a choice.

Withdrawal immediately disables collection, sets Google's disable flag, purges
pending commands in place, sends denied consent where possible, removes a settled
loader node and clears application-owned `duh_ga*` cookies plus legacy `_ga`
and the configured stream's `_ga_<stream>` cookie. Expirations use Path=/ for
host-only and exact-current-host domain scopes; shared parent domains and other
streams are never targeted. Saved denials also clean legacy cookies on reload. An in-flight
loader is retained until it settles, with collection disabled, so a rapid regrant
cannot insert a duplicate SDK. Neither
same-tab nor cross-tab withdrawal reloads the page or clears tool state. Removing
a script node does not unload an executed SDK: its disable flag and denied
consent remain in force. A fresh explicit grant can resume it without loading it
twice or replaying old tool actions.

Rejection is remembered in sessionStorage before it is written to localStorage.
If the shared write fails, the implementation also tries to remove an old grant.
The current-page denial remains active even if all persistence attempts fail.
A delayed grant event cannot undo that failed withdrawal; resuming on this page
requires a fresh explicit opt-in.
A session marker survives reload and continues to deny collection after shared
storage recovers. If every write/removal channel is unavailable, automatic saved
grants fail closed while that failure persists. No browser-only implementation
can reconstruct a choice after reload if every persistence channel rejected it
and later silently recovered; keep storage available for durable preferences.

SDK failures during initialization, navigation, tool actions or withdrawal are
contained. Cleanup operations are independent, so a throwing vendor call cannot
prevent the disable flag, preference persistence or other shutdown steps.

Reference: <https://developers.google.com/tag-platform/security/guides/consent>.

### Event and privacy contract

| Event         | Additional parameters                       |
| ------------- | ------------------------------------------- |
| `page_view`   | None                                        |
| `tool_opened` | Static `tool_name`                          |
| `tool_action` | Static `tool_name` and allowlisted `action` |

Common parameters are the configured stream ID, an allowlisted production page
URL, a static page title and an empty referrer. Query strings, fragments and
campaign parameters are excluded. Unknown paths are not reported; navigation to
one stops an active tag without reloading. Each known route is counted once per visit,
including client navigation. Query-only changes are not additional page views.
Actions are attempts, not assertions that a conversion succeeded; no error text
or success-derived output is collected. Actions before consent are discarded.

Primary actions are format/minify/validate, compare, encode/decode, UUID/hash
generation and timestamp conversion. Copy, download, examples, search text,
input length, algorithm outputs, generated IDs and JWT claims are not parameters.
The runtime allowlist rejects unknown tools and actions, even if called incorrectly.

Tool processing stays browser-only, without uploads or a processing backend.
Opted-in analytics still sends ordinary device/connection information to Google;
this is not an anonymous or zero-network guarantee. Google code runs in the page
and can access its DOM. The application controls its own event payloads, but tests
cannot certify a third-party SDK or future dashboard configuration. Maintain the
stream settings and verify real traffic before enabling collection for visitors.

References:

- <https://developers.google.com/analytics/devguides/collection/ga4/reference/config>
- <https://support.google.com/analytics/answer/9216061>
- <https://support.google.com/analytics/answer/6366371>

## Advertising remains a separate stage

No AdSense script, publisher ID, advertising consent grant or ads.txt file is
included. The user's plan permits future advertisements on all pages, including
tool pages; this stage does not impose an ad-free tool-page policy.

Before advertising, select an actual CMP and review the audience/jurisdictions,
Google requirements, consent categories, withdrawal behavior, disclosures and
vendor list. Google's current requirements include a certified CMP for
personalized ads in the EEA, UK and Switzerland. Non-personalized ads should not
be assumed consent-free. The analytics-only preferences here are not a certified
advertising CMP or authorization for advertising storage/personalization.

Keep scripts from receiving tool data through event parameters, URLs or automatic
form/search collection. Third-party scripts on a workspace can access DOM values;
consent and ad placement alone do not create technical isolation. Reassess the
privacy claims and verify actual traffic before enabling ads across tool pages.
Reserve ad space outside controls and outputs and test narrow screens and blocked
ads. No publisher credentials, contact details or legal claims have been invented.

Reference: <https://support.google.com/adsense/answer/13554116>.

## Validation

```sh
npm run format:check
npm run lint
npm run typecheck
npm run test:unit
npm run build
npm run test:e2e:built
npm run test:e2e:analytics
git diff --check
```

Run the regular suite with the optional GA ID unset. Its original network guard
is unchanged: unexpected external requests and request bodies still fail tests.
SEO tests inspect actual generated HTML, sitemap, robots and PNG bytes.

`test:e2e:analytics` builds with clearly synthetic test-only GA/GSC values and
runs a separate Chromium configuration. Exact Google script and collection URLs
are intercepted locally; every other external request fails. Tests cover consent,
all nine action integrations, clean metadata/URLs, withdrawal, storage failure,
blocked scripts and mobile accessibility. This verifies our integration rather
than Google's SDK. Finally the runner rebuilds with the original environment,
even on test failure, so no synthetic ID is left in the deployable bundle.

Reports: `playwright-report/` for regular E2E, `playwright-report/analytics/` for
mocked analytics, and `test-results/` for JSON reports and failure artifacts.
CI runs both suites and uploads both. No extra dependencies are required.
Regression cases also cover failed rejection writes followed by reload, actual
cross-tab withdrawal with populated workspaces, late SDK loading after queue
purging, fresh regrant and SDK failures during initialization/navigation/shutdown.
The context-level mock guard covers every opened tab and rejects unexpected
external requests and first-party request bodies. The regular suite's guard is
unchanged.

## Stage 1 change inventory

All paths below are relative to the `feature/seo-analytics-foundation` worktree.
The nine tool files receive only an analytics import and static action calls;
their processing, controls, output and validation behavior are retained.

| File                                                                   | Change and purpose                                                                                                     |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `metadata/site.ts`                                                     | Modified: define the single approved production origin.                                                                |
| `metadata/seo.ts`                                                      | New: shared canonical/social metadata and deployment-environment helpers.                                              |
| `app/layout.tsx`                                                       | Modified: metadataBase, optional verification, preview robots metadata and consent-gated analytics component.          |
| `app/page.tsx`                                                         | Modified: explicit homepage canonical and social metadata.                                                             |
| `app/tools/[slug]/page.tsx`                                            | Modified: consistent canonical, Open Graph and Twitter metadata for each published tool.                               |
| `app/sitemap.ts`                                                       | New: canonical homepage and nine published tools, without invented dates.                                              |
| `app/robots.ts`                                                        | New: crawler rules and production sitemap reference.                                                                   |
| `app/social-image/route.tsx`                                           | New: static branded PNG using the existing icon and design colors.                                                     |
| `next.config.ts`                                                       | Modified: noindex response headers for non-production Vercel deployments.                                              |
| `lib/analytics-policy.ts`                                              | New: static routes, titles, allowed actions, host and measurement-ID validation.                                       |
| `lib/analytics.ts`                                                     | New: consent-gated tag lifecycle, clean events, preference persistence and withdrawal.                                 |
| `lib/analytics-consent.ts`                                             | New: fail-closed saved-consent restoration, session denial marker and rejection persistence fallback.                  |
| `components/analytics/analytics.tsx`                                   | New: optional footer preferences and client-navigation tracking.                                                       |
| `features/json-formatter/components/json-formatter-tool.tsx`           | Modified: static format, minify and validate action events.                                                            |
| `features/json-validator/components/json-validator-tool.tsx`           | Modified: static validate action event.                                                                                |
| `features/json-compare/components/json-compare-tool.tsx`               | Modified: static compare action event.                                                                                 |
| `features/base64/components/base64-tool.tsx`                           | Modified: static encode/decode action events.                                                                          |
| `features/url-encoding/components/url-encoding-tool.tsx`               | Modified: static encode/decode action events.                                                                          |
| `features/jwt-decoder/components/jwt-decoder-tool.tsx`                 | Modified: static decode action event.                                                                                  |
| `features/uuid-generator/components/uuid-generator-tool.tsx`           | Modified: static generate action event.                                                                                |
| `features/timestamp-converter/components/timestamp-converter-tool.tsx` | Modified: static convert action event.                                                                                 |
| `features/hash-generator/components/hash-generator-tool.tsx`           | Modified: static generate action event.                                                                                |
| `.env.example`                                                         | New: blank optional verification and GA4 configuration values.                                                         |
| `.gitignore`                                                           | Modified: allow committing only the safe environment example.                                                          |
| `package.json`                                                         | Modified: add the isolated analytics validation command.                                                               |
| `playwright.analytics.config.ts`                                       | New: separate mocked suite and report locations, retaining the existing Chromium settings.                             |
| `scripts/test-analytics.mjs`                                           | New: build synthetic fixtures, test locally and restore the original build.                                            |
| `tests/unit/seo-analytics.test.ts`                                     | New: canonical routing, sitemap, robots, preview and analytics policy safeguards.                                      |
| `tests/unit/analytics-consent.test.ts`                                 | New: stale grants, rejected storage writes/removals, blocked session storage and explicit regrant regression coverage. |
| `tests/e2e/seo.spec.ts`                                                | New: rendered metadata, reachable sitemap URLs, robots and actual PNG verification.                                    |
| `tests/analytics/analytics.spec.ts`                                    | New: exact endpoint mocks, consent lifecycle, all nine tools, payload safeguards and accessibility.                    |
| `.github/workflows/ci.yml`                                             | Modified: run the mocked analytics suite alongside existing validation and artifact upload.                            |
| `README.md`                                                            | Modified: describe optional analytics and link setup documentation.                                                    |
| `TESTING.md`                                                           | Modified: document the additional command and unchanged core network guard.                                            |
| `SEO_ANALYTICS.md`                                                     | New: setup instructions, privacy contract, limitations and this inventory.                                             |

No dependency versions changed; `package-lock.json` is unchanged. No AdSense,
backend, accounts, tool redesign or replacement of existing tests is included.
