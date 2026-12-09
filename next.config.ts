import type { NextConfig } from "next";

// GitHub Pages serves this repo under /dev-profile, so the deploy workflow sets
// NEXT_PUBLIC_BASE_PATH. Local dev leaves it empty and serves from /.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ""

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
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
