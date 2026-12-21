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
  const direct = headers.get("x-nf-client-connection-ip")?.trim();
  if (direct) return direct;
  // On Netlify the proxy does not get that header, but Netlify appends the
  // connecting address to X-Forwarded-For, so the right-most entry is real;
  // anything to its left was sent by the visitor and is ignored. Netlify
  // marks its requests with x-nf-request-id. Elsewhere (the Docker image
  // behind Caddy) /api does not pass through here, so nothing is trusted.
  if (!headers.get("x-nf-request-id")) return undefined;
  const last = headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  return last || undefined;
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
  // Rewrite here rather than leave it to next.config's rewrites: on Netlify,
  // headers added by the proxy do not reach a next.config rewrite to another
  // host, but they do reach a rewrite made here.
  const backend = process.env.BACKEND_URL;
  if (backend) {
    const target = new URL(request.nextUrl.pathname + request.nextUrl.search, backend);
    return NextResponse.rewrite(target, { request: { headers } });
  }
  return NextResponse.next({ request: { headers } });
}

async function sha8(v: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 8);
}

export async function proxy(request: NextRequest) {
  // TEMPORARY diagnostic (never merged): fingerprints only.
  if (request.nextUrl.pathname === "/api/v1/diag-fp") {
    const r = new NextResponse("ok");
    r.headers.set("x-diag-key-sha8", await sha8(process.env.INTERNAL_API_KEY ?? ""));
    r.headers.set("x-diag-ip-sha8", await sha8(visitorIP(request.headers) ?? ""));
    return r;
  }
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
