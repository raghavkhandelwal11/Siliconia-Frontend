import { NextResponse, type NextRequest } from "next/server";

// Runs before every page and every forwarded /api or /test-inbox request.
//
// Pages (T7.7, assessment L7): a fresh nonce per request and a strict script
// policy, so only scripts this app wrote can run; an injected <script> or
// inline handler is refused. Next.js adds the nonce to its own scripts by
// reading the policy from the request; our one inline script (the theme
// script in app/layout.tsx) reads it from the x-nonce header. Styles keep
// 'unsafe-inline': styles cannot run code and React style attributes need it.
//
// /api and /test-inbox (T7.3, assessment L3): the backend sees Netlify's few
// addresses, not the visitor's, so its per-visitor limits would count
// everyone together. We pass the visitor's address with the shared key; the
// backend trusts it only with that key (httpx.RealIP).

export const CLIENT_IP_HEADER = "x-siliconics-client-ip";
export const PROXY_KEY_HEADER = "x-siliconics-proxy-key";

export function contentSecurityPolicy(nonce: string, dev: boolean): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${dev ? " ws: http://localhost:*" : ""}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

/** The visitor's address as the hosting edge saw it, or undefined. */
export function visitorIP(headers: Headers): string | undefined {
  // Netlify sets this from the TCP connection; a visitor cannot forge it.
  // Elsewhere (the Docker image behind Caddy) /api does not pass through here.
  const ip = headers.get("x-nf-client-connection-ip")?.trim();
  return ip || undefined;
}

function forwardToBackend(request: NextRequest): NextResponse {
  const headers = new Headers(request.headers);
  // Never pass on what a visitor sent in our own header names.
  headers.delete(CLIENT_IP_HEADER);
  headers.delete(PROXY_KEY_HEADER);
  const key = process.env.INTERNAL_API_KEY;
  const ip = visitorIP(request.headers);
  if (key && ip) {
    headers.set(CLIENT_IP_HEADER, ip);
    headers.set(PROXY_KEY_HEADER, key);
  }
  const res = NextResponse.next({ request: { headers } });
  // TEMPORARY diagnostic (never merged): which inputs exist on Netlify. Flags only, no values.
  const h = request.headers;
  res.headers.set("x-diag-has-key", key ? `yes-${key.length >= 32 ? "long" : "short"}` : "no");
  res.headers.set("x-diag-nf-ip", h.get("x-nf-client-connection-ip") ? "yes" : "no");
  res.headers.set("x-diag-xff-count", String((h.get("x-forwarded-for") ?? "").split(",").filter(Boolean).length));
  res.headers.set("x-diag-x-real-ip", h.get("x-real-ip") ? "yes" : "no");
  res.headers.set("x-diag-nf-geo", h.get("x-nf-geo") ? "yes" : "no");
  res.headers.set("x-diag-header-names", [...h.keys()].filter((k) => k.startsWith("x-")).sort().join(","));
  return res;
}

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path.startsWith("/api/") || path === "/test-inbox" || path.startsWith("/test-inbox/")) {
    return forwardToBackend(request);
  }

  const nonce = btoa(crypto.randomUUID());
  const policy = contentSecurityPolicy(nonce, process.env.NODE_ENV === "development");
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: [
    // Everything except build assets and files with an extension (icons,
    // robots.txt, sitemap.xml), which run no scripts.
    "/((?!_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
