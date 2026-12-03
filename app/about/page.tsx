import Link from "next/link";

import { InfoPage } from "@/components/content/info-page";
import { pageMetadata } from "@/metadata/seo";
import { siteConfig } from "@/metadata/site";
import { trustPages } from "@/metadata/trust-pages";
import { availableTools } from "@/tools/registry";

const page = trustPages.about;
export const metadata = pageMetadata(
  `${page.label} — ${siteConfig.name}`,
  page.description,
  page.href,
);

export default function AboutPage() {
  return (
    <InfoPage
      page={page}
      intro="Useful developer utilities, close at hand. DevUtilsHub brings common formatting, inspection and conversion tasks into one browser-based workspace."
      sections={[
        {
          id: "the-project",
          title: "An independent developer project",
          content: (
            <>
              <p>
                DevUtilsHub is independently maintained by an individual
                developer. Its purpose is straightforward: make everyday
                developer tasks convenient without requiring an account, an
                installation or a separate API service for each operation.
              </p>
              <p>
                Use it to inspect a JSON response, decode a text value, compare
                structures or generate a test identifier. The tools share a
                focused interface, practical examples and light and dark themes.
              </p>
            </>
          ),
        },
        {
          id: "the-tools",
          title: "Nine tools, one workspace",
          content: (
            <>
              <p>
                Each of these published tools runs its core operation in your
                browser.
              </p>
              <ul>
                {availableTools.map((tool) => (
                  <li key={tool.slug}>
                    <Link href={`/tools/${tool.slug}`}>{tool.title}</Link> —{" "}
                    {tool.description}
                  </li>
                ))}
              </ul>
              <p>
                JSON validation checks syntax rather than a supplied JSON
                Schema. JWT decoding does not verify a token’s signature or
                establish trust. MD5 and SHA-1 are included for legacy
                compatibility, not modern security-sensitive uses. Check each
                tool’s explanation before relying on a result.
              </p>
            </>
          ),
        },
        {
          id: "local-first",
          title: "Local-first, with clear boundaries",
          content: (
            <>
              <p>
                Tool inputs are processed locally rather than submitted to a
                processing API. Copy and download actions use your browser’s
                capabilities. This reduces unnecessary transmission of the
                material you are working with.
              </p>
              <p>
                That does not mean the entire website has no third-party
                processing. Hosting receives ordinary web requests, and optional
                Google Analytics can run after consent when configured. The{" "}
                <Link href="/privacy">Privacy Policy</Link> explains these
                boundaries and your choices.
              </p>
              <p>
                Keep production credentials and other secrets out of online
                tools whenever possible. Local processing cannot protect against
                an untrusted device, browser extension or an unsafe clipboard
                workflow.
              </p>
            </>
          ),
        },
        {
          id: "help-improve",
          title: "Help make the tools better",
          content: (
            <>
              <p>
                Found an edge case or have an idea for a useful improvement? The{" "}
                <Link href="/contact">contact page</Link> explains how to share
                feedback through the public project repository.
              </p>
              <p>
                For important work, independently verify outputs and review the{" "}
                <Link href="/terms">Terms of Use</Link>. You can also return to
                the <Link href="/#all-tools">complete tool catalog</Link>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
