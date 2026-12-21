import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { contentSecurityPolicy, proxy } from "./proxy";

// NextResponse.next({ request: { headers } }) hands the changed request
// headers to Next as x-middleware-request-<name>.
const forwarded = (res: Response, name: string) => res.headers.get(`x-middleware-request-${name}`);

describe("proxy", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("gives every page a fresh nonce and no inline scripts (assessment L7)", () => {
    const a = proxy(new NextRequest("https://shop.test/"));
    const b = proxy(new NextRequest("https://shop.test/p/phone"));
    const policy = a.headers.get("content-security-policy")!;
    const scripts = policy.split("; ").find((d) => d.startsWith("script-src"))!;
    expect(scripts).not.toContain("'unsafe-inline'");
    expect(scripts).not.toContain("'unsafe-eval'");
    expect(scripts).toContain("'strict-dynamic'");
    const nonce = forwarded(a, "x-nonce")!;
    expect(nonce.length).toBeGreaterThan(20);
    expect(scripts).toContain(`'nonce-${nonce}'`);
    expect(forwarded(b, "x-nonce")).not.toBe(nonce);
    expect(policy).toContain("frame-ancestors 'none'");
  });

  it("allows eval only in development", () => {
    expect(contentSecurityPolicy("n", true)).toContain("'unsafe-eval'");
    expect(contentSecurityPolicy("n", false)).not.toContain("'unsafe-eval'");
  });

  it("passes the visitor's address to the backend with the key (assessment L3)", () => {
    vi.stubEnv("INTERNAL_API_KEY", "k".repeat(48));
    const res = proxy(
      new NextRequest("https://shop.test/api/v1/auth/otp/send", {
        method: "POST",
        headers: { "x-nf-client-connection-ip": "49.36.1.2", "x-forwarded-for": "1.1.1.1, 18.191.85.42" },
      }),
    );
    expect(forwarded(res, "x-siliconics-client-ip")).toBe("49.36.1.2");
    expect(forwarded(res, "x-siliconics-proxy-key")).toBe("k".repeat(48));
    expect(res.headers.get("content-security-policy")).toBeNull();
  });

  it("on Netlify uses the address Netlify appended, not what the visitor sent", () => {
    vi.stubEnv("INTERNAL_API_KEY", "k".repeat(48));
    const res = proxy(
      new NextRequest("https://shop.test/api/v1/auth/otp/send", {
        method: "POST",
        headers: { "x-nf-request-id": "01ABC", "x-forwarded-for": "6.6.6.6, 7.7.7.7, 49.36.1.2" },
      }),
    );
    expect(forwarded(res, "x-siliconics-client-ip")).toBe("49.36.1.2");
  });

  it("sends /api and /test-inbox to the backend itself, keeping the query", () => {
    vi.stubEnv("BACKEND_URL", "https://backend.test");
    const res = proxy(new NextRequest("https://shop.test/test-inbox/api/messages?to=9812345678"));
    expect(res.headers.get("x-middleware-rewrite")).toBe("https://backend.test/test-inbox/api/messages?to=9812345678");
    expect(proxy(new NextRequest("https://shop.test/")).headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("trusts no X-Forwarded-For outside Netlify", () => {
    vi.stubEnv("INTERNAL_API_KEY", "k".repeat(48));
    const res = proxy(new NextRequest("https://shop.test/api/v1/cart", { headers: { "x-forwarded-for": "6.6.6.6" } }));
    expect(forwarded(res, "x-siliconics-client-ip")).toBeNull();
    expect(forwarded(res, "x-siliconics-proxy-key")).toBeNull();
  });

  it("never forwards a visitor's own copy of those headers", () => {
    vi.stubEnv("INTERNAL_API_KEY", "");
    const res = proxy(
      new NextRequest("https://shop.test/test-inbox", {
        headers: { "x-siliconics-client-ip": "6.6.6.6", "x-siliconics-proxy-key": "guess" },
      }),
    );
    expect(forwarded(res, "x-siliconics-client-ip")).toBeNull();
    expect(forwarded(res, "x-siliconics-proxy-key")).toBeNull();
    expect(res.headers.get("x-middleware-override-headers")).not.toContain("x-siliconics");
  });
});
