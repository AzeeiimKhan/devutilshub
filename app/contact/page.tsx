import Link from "next/link";

import { InfoPage } from "@/components/content/info-page";
import { pageMetadata } from "@/metadata/seo";
import { siteConfig } from "@/metadata/site";
import { contactConfig } from "@/metadata/contact";
import { trustPages } from "@/metadata/trust-pages";

const page = trustPages.contact;
export const metadata = pageMetadata(
  `${page.label} — ${siteConfig.name}`,
  page.description,
  page.href,
);

export default function ContactPage() {
  const email = contactConfig.email.trim();

  return (
    <InfoPage
      page={page}
      intro="Share bug reports and feature requests through GitHub Issues. Current email availability is listed below; no account or contact form is required to use the tools."
      sections={[
        {
          id: "public-feedback",
          title: "Bug reports & feature requests",
          content: (
            <>
              <p>
                Visit the{" "}
                <a
                  href={siteConfig.links.githubIssues}
                  target="_blank"
                  rel="noreferrer"
                >
                  DevUtilsHub GitHub Issues
                </a>{" "}
                to report a bug or suggest a feature. GitHub is an optional
                external service with its own account requirements and policies.
              </p>
              <p>
                A useful bug report includes the tool name, what you expected,
                what happened, your browser and a small, harmless example that
                reproduces the problem. For a feature request, describe the task
                you want to complete and why the current tools do not cover it.
              </p>
              <p>
                This is an independently maintained project. No response time or
                implementation schedule is promised.
              </p>
            </>
          ),
        },
        {
          id: "email-contact",
          title: "Email contact",
          content: (
            <>
              {email ? (
                <p>
                  For questions that are not suitable for a public issue, email{" "}
                  <a href={`mailto:${email}`}>{email}</a>.
                </p>
              ) : (
                <p className="text-foreground font-medium">
                  Project email contact coming soon.
                </p>
              )}
              <p>
                There is no contact form on this website. GitHub Issues is the
                current channel for public feedback; share only information
                suitable for public viewing.
              </p>
            </>
          ),
        },
        {
          id: "safe-reporting",
          title: "Keep reports safe to share",
          content: (
            <>
              <p>
                Public GitHub reports are not a private support channel. Do not
                include live JWTs, passwords, API keys, personal information,
                customer data or confidential screenshots. Replace sensitive
                values with synthetic examples before sharing.
              </p>
              <p>
                Do not disclose exploitable security details publicly.{" "}
                {email
                  ? "Use the email contact above for an initial private enquiry, without including credentials or confidential tool data."
                  : "A dedicated private reporting channel is not currently published; avoid posting details that could put users or systems at risk."}
              </p>
            </>
          ),
        },
        {
          id: "privacy-questions",
          title: "Privacy questions",
          content: (
            <>
              <p>
                Read the <Link href="/privacy">Privacy Policy</Link> for local
                processing, browser storage and optional analytics choices.
                General, non-sensitive questions can be raised through the
                public repository, but do not post private data to request help
                or deletion.
              </p>
              <p>
                Learn more <Link href="/about">about the project</Link> or
                review the <Link href="/terms">Terms of Use</Link>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
