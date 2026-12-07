import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Auth/session pages read cookies + Prisma at request time.
  // Cache Components can be re-enabled later with Suspense boundaries.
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
