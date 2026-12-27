import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The scaffold turns on Cache Components. Phase 1 keeps every journey in the
  // browser, so there is nothing to cache on the server, and preserving hidden
  // routes would keep old answers on screen. Revisit with Supabase in Phase 2.
  poweredByHeader: false,
  images: {
    // Samples are at most 2560 px wide, so larger variants would add nothing.
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560],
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
