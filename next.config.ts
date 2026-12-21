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

const nextConfig: NextConfig = {
  // The Docker image runs the standalone server; Netlify (NETLIFY=true while
  // building) uses its own Next.js runtime instead.
  output: process.env.NETLIFY ? undefined : "standalone",
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${backendURL}/api/:path*` },
      { source: "/test-inbox", destination: `${backendURL}/test-inbox` },
    ];
  },
};

export default withNextIntl(nextConfig);
