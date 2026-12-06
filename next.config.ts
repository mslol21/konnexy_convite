import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  serverExternalPackages: ["@electric-sql/pglite", "pg", "@aws-sdk/client-s3"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
