import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // The React Compiler memoizes the components marked "use memo": the few that are drawn again on every key or message
  // (the composer, the chat, a message row, the emoji grid, a chat's info), so a change redraws only what reads it. Only those, because compiling every component made the first download about a tenth larger for
  // little gain elsewhere. The lint rules (eslint-plugin-react-hooks) hold all the code to what it needs.
  reactCompiler: { compilationMode: "annotation" },
  // Where the build is written. Unset, it is .next. A second build can be kept beside a running one (PARLEY_DIST_DIR).
  distDir: process.env.PARLEY_DIST_DIR || ".next",
  // Pages are never shown inside another site, and the browser keeps what it sends and asks for to Parley's own
  // address. Camera and microphone are for Parley's own pages (calls and voice notes); nothing else is asked for.
  // The files that let the Parley app open Parley's links (app/api/app-links).
  async rewrites() {
    return [
      { source: "/.well-known/assetlinks.json", destination: "/api/app-links/android" },
      { source: "/.well-known/apple-app-site-association", destination: "/api/app-links/apple" },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), display-capture=(self), geolocation=(self), payment=(), usb=()" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
        ],
      },
    ];
  },
  // mediasoup (lib/server/sfu.ts) starts its media worker from a native binary inside its package, so it is loaded
  // as a plain Node module rather than bundled.
  serverExternalPackages: ["mediasoup"],
  turbopack: {
    // libolm (lib/e2e/client.ts) names Node's fs, path and crypto in a branch that only runs under Node. The browser
    // bundle never takes it, so those names are pointed at an empty module.
    resolveAlias: {
      fs: { browser: "./lib/e2e/empty.ts" },
      path: { browser: "./lib/e2e/empty.ts" },
      crypto: { browser: "./lib/e2e/empty.ts" },
    },
  },
  // The same libolm names, for the webpack build (next build --webpack), which does not read the turbopack block above.
  webpack: (config: { resolve: { fallback?: Record<string, false> } }) => {
    config.resolve.fallback = { ...config.resolve.fallback, fs: false, path: false, crypto: false };
    return config;
  },
  experimental: {
    // Without a connection, moving between screens and the app's server calls wait for it to come back and
    // then carry on, instead of the browser's "No internet" page (node_modules/next/dist/docs/01-app/
    // 03-api-reference/05-config/01-next-config-js/useOffline.md). The "Connecting…" bar says what's happening.
    useOffline: true,
    // Files go up as binary (PUT /media/<id>, or a Blob in uploadMedia), at most 12 MB each, so an action's
    // body never needs more than that and its form overhead.
    serverActions: { bodySizeLimit: "13mb" },
  },
};

export default nextConfig;
