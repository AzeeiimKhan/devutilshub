import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Base64Tool } from "@/features/base64/components/base64-tool";
import { JsonToolGuide } from "@/features/json-content/json-tool-guide";
import { EncodingJwtToolGuide } from "@/features/encoding-jwt-content/encoding-jwt-tool-guide";
import { HashGeneratorTool } from "@/features/hash-generator/components/hash-generator-tool";
import { JsonCompareTool } from "@/features/json-compare/components/json-compare-tool";
import { JsonFormatterTool } from "@/features/json-formatter/components/json-formatter-tool";
import { JsonValidatorTool } from "@/features/json-validator/components/json-validator-tool";
import { JwtDecoderTool } from "@/features/jwt-decoder/components/jwt-decoder-tool";
import { TimestampConverterTool } from "@/features/timestamp-converter/components/timestamp-converter-tool";
import { UrlEncodingTool } from "@/features/url-encoding/components/url-encoding-tool";
import { UuidGeneratorTool } from "@/features/uuid-generator/components/uuid-generator-tool";
import { UtilityToolGuide } from "@/features/utility-content/utility-tool-guide";
import {
  RelatedTools,
  ToolCommonMistakes,
  ToolFAQ,
} from "@/features/tool-engine/components/tool-content-sections";
import { ToolPageShell } from "@/features/tool-engine/components/tool-page-shell";
import { getToolBySlug, tools } from "@/tools/registry";
import { pageMetadata } from "@/metadata/seo";
import { siteConfig } from "@/metadata/site";

type ToolPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return tools
    .filter((tool) => tool.availability === "available")
    .map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool || tool.availability !== "available") {
    return {
      title: "Tool not found",
      robots: { index: false, follow: false },
    };
  }

  return pageMetadata(
    `${tool.seoTitle ?? tool.title} — ${siteConfig.name}`,
    tool.description,
    `/tools/${tool.slug}`,
  );
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool || tool.availability !== "available") notFound();

  return (
    <ToolPageShell tool={tool}>
      <div className="container-shell">
        {tool.slug === "json-formatter" ? (
          <JsonFormatterTool tool={tool} />
        ) : null}
        {tool.slug === "json-validator" ? (
          <JsonValidatorTool tool={tool} />
        ) : null}
        {tool.slug === "json-compare" ? <JsonCompareTool tool={tool} /> : null}
        {tool.slug === "base64" ? <Base64Tool tool={tool} /> : null}
        {tool.slug === "url-encode-decode" ? (
          <UrlEncodingTool tool={tool} />
        ) : null}
        {tool.slug === "jwt-decoder" ? <JwtDecoderTool tool={tool} /> : null}
        {tool.slug === "uuid-generator" ? <UuidGeneratorTool /> : null}
        {tool.slug === "timestamp-converter" ? (
          <TimestampConverterTool />
        ) : null}
        {tool.slug === "hash-generator" ? (
          <HashGeneratorTool tool={tool} />
        ) : null}
        <JsonToolGuide slug={tool.slug} />
        <EncodingJwtToolGuide slug={tool.slug} />
        <UtilityToolGuide slug={tool.slug} />
        <ToolCommonMistakes
          mistakes={tool.commonMistakes}
          title={
            tool.slug === "json-validator"
              ? "Common JSON errors"
              : tool.slug === "json-compare"
                ? "Comparison notes"
                : tool.slug === "base64"
                  ? "Base64 essentials"
                  : tool.slug === "url-encode-decode"
                    ? "URL encoding essentials"
                    : tool.slug === "jwt-decoder"
                      ? "JWT decoding essentials"
                      : tool.slug === "uuid-generator"
                        ? "UUID generation essentials"
                        : tool.slug === "timestamp-converter"
                          ? "Unix time essentials"
                          : tool.slug === "hash-generator"
                            ? "Hashing essentials"
                            : undefined
          }
        />
        <RelatedTools slugs={tool.relatedTools} />
        <ToolFAQ
          items={tool.faq}
          title={
            tool.slug === "json-validator"
              ? "About JSON validation"
              : tool.slug === "json-compare"
                ? "About JSON comparison"
                : tool.slug === "base64"
                  ? "About Base64"
                  : tool.slug === "url-encode-decode"
                    ? "About URL encoding"
                    : tool.slug === "jwt-decoder"
                      ? "About JWT decoding"
                      : tool.slug === "uuid-generator"
                        ? "About UUID v4"
                        : tool.slug === "timestamp-converter"
                          ? "About Unix timestamps"
                          : tool.slug === "hash-generator"
                            ? "About hashing"
                            : undefined
          }
        />
      </div>
    </ToolPageShell>
  );
}
