import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    const isPreview =
      process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
    return isPreview
      ? [
          {
            source: "/:path*",
            headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
          },
        ]
      : [];
  },
};

export default nextConfig;
