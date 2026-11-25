import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produces a small self-contained server for Docker / Cloud Run.
  output: "standalone",
  serverExternalPackages: ["@prisma/client", "bcryptjs", "@google-cloud/storage"],
  experimental: {
    serverActions: { bodySizeLimit: "12mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
