import Link from "next/link";

import { InfoPage } from "@/components/content/info-page";
import { pageMetadata } from "@/metadata/seo";
import { siteConfig } from "@/metadata/site";
import { trustPages } from "@/metadata/trust-pages";

const page = trustPages.contact;
export const metadata = pageMetadata(
  `${page.label} — ${siteConfig.name}`,
  page.description,
  page.href,
);

export default function ContactPage() {
  return (
    <InfoPage
      page={page}
      intro="Have a bug report or an idea for a better developer workflow? The public project repository is the available starting point for feedback."
      sections={[
        {
          id: "public-feedback",
          title: "Bug reports & feature requests",
          content: (
            <>
              <p>
                Visit the{" "}
                <a
                  href={siteConfig.links.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  DevUtilsHub GitHub repository
                </a>{" "}
                to view the project and use the reporting options available
                there. GitHub is an optional external service with its own
                account requirements and policies.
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
            <p>
              A dedicated email contact channel is not currently published.
              There is no contact form on this website. Please use the public
              repository only when your message is suitable for public viewing.
            </p>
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
                Do not disclose exploitable security details publicly. A
                dedicated private reporting channel is not currently published;
                avoid posting details that could put users or systems at risk.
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
