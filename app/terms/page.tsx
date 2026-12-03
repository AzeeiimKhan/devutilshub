import Link from "next/link";

import { InfoPage } from "@/components/content/info-page";
import { pageMetadata } from "@/metadata/seo";
import { siteConfig } from "@/metadata/site";
import { trustPages } from "@/metadata/trust-pages";

const page = trustPages.terms;
export const metadata = pageMetadata(
  `${page.label} — ${siteConfig.name}`,
  page.description,
  page.href,
);

export default function TermsPage() {
  return (
    <InfoPage
      page={page}
      updated
      intro="These terms describe responsible use of DevUtilsHub and the practical limits of its developer tools. Please read them before relying on a result."
      sections={[
        {
          id: "using-the-site",
          title: "Using DevUtilsHub",
          content: (
            <>
              <p>
                DevUtilsHub is an independently maintained collection of
                browser-based tools for formatting, validating and comparing
                JSON, encoding and decoding text, inspecting JWTs, generating
                UUIDs and hashes, and converting timestamps.
              </p>
              <p>
                You may use the tools for personal or professional developer
                workflows, subject to these terms and applicable law. No account
                is required. If these terms are not acceptable to you, please do
                not use the website.
              </p>
            </>
          ),
        },
        {
          id: "acceptable-use",
          title: "Use the tools responsibly",
          content: (
            <>
              <p>
                Use only data you are authorized to process. Do not use the site
                for unlawful activity, to infringe another person’s rights, to
                interfere with its operation or to attempt unauthorized access
                to systems.
              </p>
              <p>
                Avoid entering credentials, personal information or confidential
                material without understanding your device, browser and sharing
                environment. Local processing reduces transmission of tool data;
                it does not remove every security or privacy risk. The{" "}
                <Link href="/privacy">Privacy Policy</Link> explains the
                distinction.
              </p>
            </>
          ),
        },
        {
          id: "verify-results",
          title: "Check important outputs independently",
          content: (
            <>
              <p>
                The tools are provided as-is and as available. They may contain
                errors, have input or browser limitations, or be unavailable. No
                promise is made that a result is correct, complete,
                uninterrupted or suitable for a particular purpose.
              </p>
              <p>
                Independently verify important outputs before using them in
                production, security decisions, financial work or other
                consequential tasks. Test against known examples and your own
                application’s requirements.
              </p>
              <ul>
                <li>
                  JSON syntax validation is not JSON Schema or business-rule
                  validation.
                </li>
                <li>
                  Decoding a JWT does not verify its signature, issuer, audience
                  or trustworthiness.
                </li>
                <li>Base64 and URL encoding do not encrypt information.</li>
                <li>
                  MD5 and SHA-1 are legacy algorithms; general-purpose hashes
                  are not password-storage schemes.
                </li>
                <li>
                  UUIDs are identifiers, not authorization controls. Timestamp
                  results depend on the selected units, timezone and browser
                  capabilities.
                </li>
              </ul>
              <p>
                The website is a convenience for developer tasks, not
                professional advice or a substitute for your own testing and
                security review.
              </p>
            </>
          ),
        },
        {
          id: "content-and-licenses",
          title: "Your data, project code & licenses",
          content: (
            <>
              <p>
                These terms do not claim ownership of the inputs you enter or
                the outputs you generate. Processing someone else’s material
                does not give you rights you did not already have.
              </p>
              <p>
                The website, project code and included third-party components
                remain subject to their applicable rights and license notices. A
                public repository is not by itself a blanket permission to copy
                or redistribute everything in it; check the relevant license
                notices before reusing code, branding or other materials.
              </p>
            </>
          ),
        },
        {
          id: "availability-and-limits",
          title: "Availability & reasonable limits",
          content: (
            <>
              <p>
                Tools and content may be updated, changed or removed as the
                project is maintained. Continuous availability, ongoing support
                and compatibility with every device are not guaranteed. You are
                responsible for deciding whether a tool is suitable for your use
                and for keeping any copies you need.
              </p>
              <p>
                These limitations do not exclude rights, remedies or
                responsibilities that cannot lawfully be excluded. They are not
                intended to remove mandatory protections that apply to you.
              </p>
              <p>
                External services, including GitHub and optional analytics, have
                their own terms. Review them when you choose to use those
                services.
              </p>
            </>
          ),
        },
        {
          id: "jurisdiction-and-contact",
          title: "Jurisdiction, updates & questions",
          content: (
            <>
              <p>
                The stated jurisdiction for these terms is India, and they are
                intended to be governed by applicable laws of India. No
                exclusive court, arbitration arrangement or waiver of mandatory
                local protections is specified here.
              </p>
              <p>
                These terms may be revised as the project changes; the date
                above identifies this version. They do not guarantee legal
                compliance or replace advice for your own circumstances.
              </p>
              <p>
                For general questions, see the{" "}
                <Link href="/contact">contact page</Link>. A dedicated email
                channel is not currently published. Learn more{" "}
                <Link href="/about">about DevUtilsHub</Link> or return to the{" "}
                <Link href="/#all-tools">tool catalog</Link>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
