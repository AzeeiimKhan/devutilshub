import Link from "next/link";

import { InfoPage } from "@/components/content/info-page";
import { pageMetadata } from "@/metadata/seo";
import { siteConfig } from "@/metadata/site";
import { contactConfig } from "@/metadata/contact";
import { trustPages } from "@/metadata/trust-pages";

const page = trustPages.privacy;
export const metadata = pageMetadata(
  `${page.label} — ${siteConfig.name}`,
  page.description,
  page.href,
);

export default function PrivacyPage() {
  return (
    <InfoPage
      page={page}
      updated
      intro="This policy explains what stays in your browser, what a normal website visit shares with service providers, and how optional analytics works."
      sections={[
        {
          id: "scope",
          title: "Who runs this website",
          content: (
            <p>
              DevUtilsHub is an independently maintained project operated by an
              individual developer. Its stated jurisdiction is India. This
              policy covers the website and its nine developer tools. No user
              account or contact form is provided. Available contact channels
              are described on the <Link href="/contact">contact page</Link>.
            </p>
          ),
        },
        {
          id: "tool-data",
          title: "Your tool inputs & results",
          content: (
            <>
              <p>
                JSON Formatter, JSON Validator, JSON Compare, Base64 Encode /
                Decode, URL Encode / Decode, JWT Decoder, UUID Generator,
                Timestamp Converter and Hash Generator perform their tool
                operations in your browser. The application does not submit the
                values you enter to a processing server or an external tool API.
              </p>
              <p>
                Tool inputs and results are held in page state; the tools do not
                deliberately save them in local storage. Your browser may retain
                page or form state through its own features. Copying a result
                places it on your device’s clipboard, and downloading saves a
                file through your browser. Those copies remain under your
                control and are not removed by changing analytics consent.
              </p>
              <p>
                The JSON Formatter’s share action copies a clean tool URL
                without your JSON. Avoid putting secrets in URLs yourself: URLs
                can appear in browser history, requests and shared links.
              </p>
              <p>
                Browser-local processing is not a security guarantee. Device
                software, browser extensions and other people with access to
                your device may see your work. Do not paste production tokens,
                credentials or confidential data unless you understand those
                risks. JWT decoding is not signature verification, and encoding
                or hashing is not a substitute for protecting a secret.
              </p>
            </>
          ),
        },
        {
          id: "browser-storage",
          title: "Preferences & browser storage",
          content: (
            <>
              <ul>
                <li>
                  <strong>Theme:</strong> the theme provider uses local storage
                  to remember your light or dark appearance preference.
                </li>
                <li>
                  <strong>Analytics choice:</strong> when analytics is
                  configured, local storage records whether you allow or reject
                  it. Session storage also supports a denial safeguard when a
                  preference cannot be saved reliably.
                </li>
                <li>
                  <strong>Analytics cookies:</strong> after consent, the Google
                  integration is configured to use first-party, host-only
                  cookies with a <code>duh_ga</code> naming prefix. Their
                  lifetime is not specified in this policy.
                </li>
              </ul>
              <p>
                You can manage site storage through your browser settings.
                Clearing it removes saved preferences and can cause the consent
                choice to be requested again. Rejecting analytics does not
                prevent you from using the tools.
              </p>
            </>
          ),
        },
        {
          id: "hosting",
          title: "Hosting & ordinary web requests",
          content: (
            <>
              <p>
                The site is hosted on Vercel. Loading pages and assets requires
                ordinary web requests, which can expose connection and request
                information such as an IP address, browser information,
                requested URL and request time to the hosting infrastructure.
              </p>
              <p>
                Browser-local tool processing does not eliminate that hosting
                activity. Logging, retention and processing locations depend on
                the hosting service and deployment configuration; this policy
                does not promise a fixed retention period or deletion schedule
                for hosting records. See{" "}
                <a
                  href="https://vercel.com/legal/privacy-notice"
                  target="_blank"
                  rel="noreferrer"
                >
                  Vercel’s Privacy Notice
                </a>{" "}
                for its description of its practices.
              </p>
            </>
          ),
        },
        {
          id: "analytics",
          title: "Optional Google Analytics",
          content: (
            <>
              <p>
                Google Analytics 4 is an optional integration. It requires a
                configured measurement ID and your explicit consent before this
                application loads the Google analytics script. A valid saved
                choice may apply on later visits. When analytics is not
                configured, no analytics preference controls or Google analytics
                script are provided by this integration.
              </p>
              <p>
                The application’s own tracking covers page views on the homepage
                and tool pages, opening a tool, and a limited set of named
                actions such as format, minify, validate, compare, encode,
                decode, generate and convert. Events use static tool
                identifiers, fixed action names, public page titles and clean
                production URLs. Query strings, URL fragments, free-text
                searches and raw errors are not included in these event
                parameters.
              </p>
              <p>
                <strong>
                  Tool inputs, outputs, JWTs, copied content and generated
                  values are not intentionally sent as analytics event
                  parameters.
                </strong>{" "}
                The integration does not collect the contents of text fields or
                clipboard operations as events.
              </p>
              <p>
                Limited event parameters do not make analytics anonymous. Once
                permitted to run, Google may process cookie identifiers, device,
                connection and usage information under its own policies,
                including automatically generated session or engagement
                information. Read{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noreferrer"
                >
                  Google’s Privacy Policy
                </a>{" "}
                for its practices.
              </p>
              <p>
                The application disables advertising storage, advertising
                personalization and Google signals in its integration. Settings
                controlled in the Google Analytics account, such as retention,
                data sharing and enhanced measurement, also affect processing
                and must be reviewed separately; the source code alone cannot
                establish the active account settings.
              </p>
            </>
          ),
        },
        {
          id: "your-choice",
          title: "Rejecting or withdrawing consent",
          content: (
            <>
              <p>
                If analytics is available, use the analytics preference controls
                below the footer to reject it or change a saved choice. Choose
                “Analytics preferences” and then “Reject analytics” to withdraw
                an earlier grant.
              </p>
              <p>
                Withdrawal stops this application’s collection, sets Google’s
                analytics consent state to denied, disables collection for the
                measurement ID, discards pending integration events and attempts
                to clear this integration’s analytics cookies. It does not
                reload the page or clear your tool inputs or results. A
                withdrawal observed from another tab also stops collection
                without reloading either workspace.
              </p>
              <p>
                If a rejection cannot be saved, analytics stays disabled on the
                current page. Session safeguards and storage checks are designed
                to prevent an old readable grant from restarting it after
                reload. Browser restrictions can prevent storage or cookie
                cleanup; this is not a promise that data already received by
                Google is deleted. An already loaded third-party script cannot
                be unloaded simply by removing its script element.
              </p>
            </>
          ),
        },
        {
          id: "other-services",
          title: "External links & advertising",
          content: (
            <>
              <p>
                Following a GitHub or other external link takes you to a
                separate service, where that service’s policies apply. Anything
                you choose to post in the public repository may be visible to
                others. Do not send private tool data in a public report.
              </p>
              <p>
                Advertising, including Google AdSense, is not currently
                integrated. Before advertising is activated, this policy,
                relevant service disclosures and consent controls must be
                reviewed and updated for the actual advertising setup.
              </p>
            </>
          ),
        },
        {
          id: "privacy-contact",
          title: "Questions & policy changes",
          content: (
            <>
              <p>
                {contactConfig.email.trim()
                  ? "The contact page lists the project email for private questions about privacy and GitHub Issues for public feedback."
                  : "Project email contact coming soon. The contact page lists GitHub Issues for general, non-sensitive questions."}{" "}
                See the <Link href="/contact">contact page</Link> for current
                options. Do not post personal information, credentials or
                confidential requests in public issues.
              </p>
              <p>
                For questions about information held by a third-party service,
                consult that service’s official privacy channels. Requests
                concerning provider-held information depend on that provider and
                applicable law. This policy does not limit any privacy rights
                you may have under applicable law.
              </p>
              <p>
                This policy should be updated when the website’s processing or
                providers change. The date above identifies this version. The{" "}
                <Link href="/about">About page</Link> explains the project, and
                the <Link href="/terms">Terms of Use</Link> describes using its
                tools.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
