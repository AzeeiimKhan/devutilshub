import { ImageResponse } from "next/og";

import { siteConfig } from "@/metadata/site";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: "80px",
        background: "#080a0f",
        color: "#f1f3f7",
        border: "16px solid #252a35",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        <svg width="96" height="96" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="14" fill="#0e1118" />
          <path
            d="M25 18 13 32l12 14M39 18l12 14-12 14"
            fill="none"
            stroke="#818cf8"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div style={{ display: "flex", fontSize: "72px", fontWeight: 700 }}>
          {siteConfig.name}
        </div>
      </div>
      <div style={{ display: "flex", marginTop: "40px", fontSize: "42px" }}>
        Privacy-first developer tools.
      </div>
      <div
        style={{
          display: "flex",
          marginTop: "20px",
          color: "#9399a8",
          fontSize: "28px",
        }}
      >
        JSON · Base64 · JWT · UUID · Timestamps · Hashes
      </div>
      <div
        style={{
          display: "flex",
          marginTop: "48px",
          color: "#818cf8",
          fontSize: "24px",
        }}
      >
        Tool inputs are processed in your browser.
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
