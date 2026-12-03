# Stage 2: trust pages

The About, Contact, Privacy Policy and Terms of Use pages are static Server Components. Their public metadata uses the Stage 1 production origin and social image. They are included in the sitemap and linked from the footer. No analytics implementation or tool behavior was changed.

## Facts established from the repository

- All nine tools perform their operations in the browser; no processing API calls or input/output persistence in tool local storage were found.
- The theme provider uses browser storage. Analytics uses local/session consent storage and configures host-only cookies with the duh prefix.
- GA4 loads only with a configured measurement ID, an allowed host/route and consent. Custom events use static page/tool/action identifiers. Withdrawal does not reload or clear tool state.
- The Stage 1 analytics route allowlist still includes only the homepage and nine tools. Trust pages are deliberately excluded; loading one directly does not start GA4. Returning to an allowed route with consent can resume collection.
- The repository cannot establish live Vercel/GA account settings or production environment variables. No assertion is made that GA4 is currently enabled in production.
- No backend contact form, accounts or advertising integration was added.
- No project-level license file was found. The Terms do not invent an ownership or redistribution license.

## Owner confirmation before publishing these policies

- Confirm actual Vercel logging, optional observability/analytics services, access controls, retention, deployment regions and relevant subprocessors. Source code cannot establish these service-side settings.
- Confirm live GA4 activation and property settings: enhanced measurement must remain disabled, along with unwanted data sharing, Google signals and advertising features, as described in SEO_ANALYTICS.md. Establish appropriate retention and review processing locations/transfers for the intended audience.
- A dedicated email/private privacy channel is not available. None has been invented. Provide a suitable private channel and review applicable contact/disclosure requirements before representing the site as ready to handle confidential privacy requests or security reports.
- Ask qualified legal counsel to review the India jurisdiction language, acceptable-use terms, as-is/availability limitations, mandatory rights, intellectual-property wording and applicable privacy duties, including operator/contact disclosures and international visitors. The pages do not claim compliance or guaranteed enforceability.
- Review whether audiences or intended uses need additional notices, including age-related obligations. No unsupported claim about a minimum age or child-directed service has been added.
- Check the policy review date (3 December 2026) against the actual release and update notices when processing changes.
- Advertising is absent. Before any AdSense activation, review the actual advertising setup, vendor disclosures, consent requirements and privacy notices; update the policy and controls before activation.
- Verify that GitHub reporting options are available in the public repository. No specific issue endpoint or response-time promise has been made.

## Sources checked

Implementation: lib/analytics.ts, lib/analytics-policy.ts, lib/analytics-consent.ts, components/analytics/analytics.tsx, components/theme-provider.tsx and the nine tool implementations.

Provider/legal references (reviewed 3 December 2026):

- Vercel Privacy Notice: https://vercel.com/legal/privacy-notice
- Google Privacy Policy: https://policies.google.com/privacy
- Google Analytics consent documentation: https://support.google.com/analytics/answer/10000067
- India Ministry of Electronics and Information Technology, DPDP Rules and enforcement materials: https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025

Provider notices describe their services; they do not establish this project's account settings or replace the operator's responsibilities.

## Validation and visual review

Run the existing format, lint, typecheck, unit, production build, tool/SEO E2E and separate mocked analytics commands. The trust-page E2E tests cover server-rendered headings, page navigation, internal routes/fragment targets, permitted external destinations, mobile/desktop layouts and accessibility in both themes. Screenshots for all four pages are attached to the Playwright HTML report (desktop dark and 320px light).

The original external-request fixture is unchanged. Link tests inspect third-party destinations without contacting those services.
