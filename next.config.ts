import type { NextConfig } from "next";

// Where a page's scripts may come from. Only Parley's own, Cloudflare's bot check, and Google Maps when a Maps key was built in,
// so a script tag slipped into a page can't load code from anywhere else; no eval (Maps needs it, so it is allowed only with
// Maps), WebAssembly for the encryption and the effects, and workers from Parley or made on the page.
// Inline scripts are still allowed: a nonce for each page would need every page drawn per request, while Parley's pages are
// drawn ahead (cacheComponents) and kept on the device for opening offline (public/sw-core.js). React escapes everything
// people write, and no page puts raw HTML from people on the page, which is what that would guard against.
// Google's reCAPTCHA and sign-in helper are let in by their own paths alone: Firebase asks for them as it texts a sign-up code
// or opens Google's or Apple's sign-in (lib/phone-sms.ts), and neither worked in a browser without them.
const MAPS = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? " 'unsafe-eval' blob: https://*.googleapis.com https://*.gstatic.com https://*.google.com" : "";
// The development server evaluates its modules.
const DEV = process.env.NODE_ENV !== "production" ? " 'unsafe-eval'" : "";
const SCRIPT_POLICY = `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://challenges.cloudflare.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://apis.google.com${MAPS}${DEV}; script-src-attr 'none'; worker-src 'self' blob:`;
// Everything else a page may load or talk to. All of Parley's own goes through its own address (pictures, sound, maps, GIFs, link
// cards), so nothing slipped into a page could send what it read anywhere else: the only others are Google's, asked as it texts a
// sign-up code, Cloudflare's bot check, and the websites the Parley browser shows in a frame that can't reach the page round it.
// script-src-attr: no onerror="…" or onclick="…" in markup ever runs, which is how most injected markup comes alive.
const REST_POLICY = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'" + (MAPS ? " https://fonts.googleapis.com" : ""),
  "img-src 'self' blob: data:" + (MAPS ? " https://*.googleapis.com https://*.gstatic.com https://*.google.com https://*.ggpht.com" : ""),
  "media-src 'self' blob: data:",
  "font-src 'self' data:" + (MAPS ? " https://fonts.gstatic.com" : ""),
  "connect-src 'self' blob: data: https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.google.com/recaptcha/ https://challenges.cloudflare.com" + (MAPS ? " https://*.googleapis.com https://*.gstatic.com https://*.google.com" : ""),
  "frame-src 'self' blob: https:",
  "manifest-src 'self'",
].join("; ");

const nextConfig: NextConfig = {
  // Set for a build made to test face unlock with a still photo as the camera (components/parley/face-setup.tsx); "0" in every
  // other build, so the test's hook is left out of the code entirely.
  env: { NEXT_PUBLIC_PARLEY_FACE_TEST: process.env.NEXT_PUBLIC_PARLEY_FACE_TEST === "1" ? "1" : "0" },
  cacheComponents: true,
  poweredByHeader: false,
  // Links keep prefetching the way they have (each link its own page). Partial Prefetching would fetch one shell per route
  // instead; Parley's screens are drawn from what the device holds, so it would save little and change what is kept offline.
  partialPrefetching: false,
  // The React Compiler memoizes the components marked "use memo": the few that are drawn again on every key or message
  // (the composer, the chat, a message row, the emoji grid, a chat's info), so a change redraws only what reads it. Only those, because compiling every component made the first download about a tenth larger for
  // little gain elsewhere. The lint rules (eslint-plugin-react-hooks) hold all the code to what it needs.
  reactCompiler: { compilationMode: "annotation" },
  // Where the build is written. Unset, it is .next. A second build can be kept beside a running one (PARLEY_DIST_DIR).
  distDir: process.env.PARLEY_DIST_DIR || ".next",
  // Pages are never shown inside another site, and the browser keeps what it sends and asks for to Parley's own
  // address. Camera and microphone are for Parley's own pages (calls and voice notes); nothing else is asked for.
  // The files that let the Parley app open Parley's links (app/api/app-links).
  // The pages that described Parley from outside are gone (app/features/page.tsx): an old link to one is sent on before anything
  // is drawn, so the page it ends on is painted as itself.
  async redirects() {
    return ["features", "how-it-works", "faq", "contact", "languages", "get"].map((p) => ({ source: `/${p}`, destination: "/", permanent: false }));
  },
  async rewrites() {
    return [
      { source: "/.well-known/assetlinks.json", destination: "/api/app-links/android" },
      { source: "/.well-known/apple-app-site-association", destination: "/api/app-links/apple" },
    ];
  },
  async headers() {
    return [
      {
        // Everything but the Parley browser's copy of a website (app/api/link/frame), which is shown inside Parley's own pages.
        source: "/:path((?!api/link/frame).*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        // A page's whole policy goes with the pages (and the service worker, which is held to it too), not with every file and
        // answer they ask for, where it would do nothing but weigh on a slow line.
        source: "/:path((?!api/|_next/|media/|i18n/|stickers/|plus-art/|plus-icons/|ringtones/|wallpapers/|avatar-art/|empty/).*)",
        // (A page's data alone, fetched by the page already open, is not a page either.)
        missing: [{ type: "header", key: "rsc" }],
        headers: [
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), display-capture=(self), geolocation=(self), payment=(), usb=()" },
          { key: "Content-Security-Policy", value: `frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; ${REST_POLICY}; ${SCRIPT_POLICY}` },
          // A window another site opened, or was opened from, has no hold on this one (sign-in with Google or Apple opens its own).
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Origin-Agent-Cluster", value: "?1" },
        ],
      },
      // An answer from the server is never a page: opened as one, it can load and run nothing.
      { source: "/api/:path((?!link/|plans/|map/).*)", headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'none'" }] },
      // People's files and what the server answers are for Parley's own pages alone: another site can't so much as put one in an
      // <img>, where a side channel could read it.
      ...["/media/:path*", "/api/:path((?!link/frame|app-links).*)"].map((source) => ({ source, headers: [{ key: "Cross-Origin-Resource-Policy", value: "same-origin" }] })),
      {
        // Artwork (stickers, Plus's pictures, icons and covers, wallpapers, empty screens): used from the browser's own copy for
        // a day without asking, then still shown at once while a fresh copy is fetched behind it. Each used to be asked about
        // again on every visit (max-age=0), a round trip to the server per picture before it could show.
        source: "/:dir(stickers|plus-art|plus-icons|ringtones|wallpapers|avatar-art|empty)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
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
  // The type check runs as its own step before `next build` (package.json "build"), so the two don't hold their memory at
  // once: together they no longer fit in 8 GB once the map's library (maplibre-gl) and its types came in. A type error still
  // stops the build, at that step.
  typescript: { ignoreBuildErrors: true },
  // Source maps for the browser's code only when asked for (a local profiling build), never in a release.
  productionBrowserSourceMaps: process.env.PARLEY_SOURCEMAPS === "1",
  experimental: {
    // Without a connection, moving between screens and the app's server calls wait for it to come back and
    // then carry on, instead of the browser's "No internet" page (node_modules/next/dist/docs/01-app/
    // 03-api-reference/05-config/01-next-config-js/useOffline.md). The "Connecting…" bar says what's happening.
    useOffline: true,
    // Files go up as binary (PUT /media/<id>, or a Blob in uploadMedia), at most 12 MB each, so an action's
    // body never needs more than that and its form overhead.
    serverActions: { bodySizeLimit: "13mb" },
    // The app's pages draw from the state on the device, not from the server, so a page once fetched is kept in the browser
    // and a tab opened again shows at once instead of waiting on the server each time.
    staleTimes: { dynamic: 300, static: 1800 },
  },
};

export default nextConfig;
