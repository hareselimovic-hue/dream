import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The scaffold turns on Cache Components. Dreams live in the browser, so there
  // is nothing to cache on the server, and preserving hidden routes would keep
  // old answers on screen. Revisit when dreams move to accounts.
  poweredByHeader: false,
  // Links from the first prototype.
  redirects: async () => [
    { source: "/vision", destination: "/my-dream", permanent: false },
    { source: "/cinema", destination: "/my-dream", permanent: false },
    { source: "/blueprint", destination: "/my-plan", permanent: false },
  ],
  images: {
    // Found stock photos go through our own server, so the browser never contacts Pexels.
    // No `search` here: the addresses carry size parameters.
    remotePatterns: [{ protocol: "https", hostname: "images.pexels.com", pathname: "/photos/**" }],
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
