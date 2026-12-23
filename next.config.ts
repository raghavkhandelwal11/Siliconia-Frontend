import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// In the prototype, Caddy serves the web app and /api on one origin (LLD 17.1).
// When running `next dev` directly on :3000, these rewrites forward API and
// test-inbox calls to the backend stack so the browser still sees one origin.
const backendURL = process.env.BACKEND_URL ?? "http://localhost:8080";

// Security headers for every page (API responses get their own from the Go
// server). The script policy needs a fresh nonce per request, so proxy.ts
// sets Content-Security-Policy.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

// Public pages are the same for every visitor (sign-in, prices, stock and
// countdowns load in the browser), so Netlify may keep a copy (P4). A copy
// older than `fresh` seconds is still served while a new one is made, for up
// to `stale` seconds. netlify/edge-functions/fresh-nonce.ts gives each visitor
// a script nonce of their own: keep these paths and the ones in netlify.toml
// the same. Other hosts ignore this header.
const DAY = 86_400;
const cachedPages: [source: string, fresh: number, stale: number][] = [
  ["/", 60, DAY],
  ["/categories", 300, DAY],
  ["/launches", 300, DAY],
  ["/help", 300, DAY],
  ["/journey", 300, DAY],
  ["/for-creators", 300, DAY],
  ["/for-promoters", 300, DAY],
  // A new listing's address may have been "not found" a moment ago, and
  // listings show prices, so these copies are short-lived.
  ["/c/:slug", 30, 300],
  ["/p/:slug", 30, 300],
];

const nextConfig: NextConfig = {
  // The Docker image runs the standalone server; Netlify (NETLIFY=true while
  // building) uses its own Next.js runtime instead.
  output: process.env.NETLIFY ? undefined : "standalone",
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      ...cachedPages.map(([source, fresh, stale]) => ({
        source,
        headers: [
          {
            key: "Netlify-CDN-Cache-Control",
            value: `public, durable, max-age=${fresh}, stale-while-revalidate=${stale}`,
          },
        ],
      })),
    ];
  },
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${backendURL}/api/:path*` },
      { source: "/test-inbox", destination: `${backendURL}/test-inbox` },
    ];
  },
};

export default withNextIntl(nextConfig);
