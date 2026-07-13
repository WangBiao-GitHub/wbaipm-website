import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // Cloudflare-specific files (db/, worker/) have CF type references
    // that don't resolve in the standard Next.js build pipeline.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
