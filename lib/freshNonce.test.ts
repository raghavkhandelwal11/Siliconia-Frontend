import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import freshNonce from "../netlify/edge-functions/fresh-nonce";
import { contentSecurityPolicy } from "../proxy";
import { withFreshNonce } from "./freshNonce";

const old = "b2xkLW5vbmNlLW9sZC1ub25jZQ==";
const page = (n: string) =>
  `<!DOCTYPE html><html><head><link rel="stylesheet" href="/a.css" nonce="${n}"/></head><body>` +
  `<script nonce="${n}">theme()</script><p>nonce=&quot;aaaaaaaaaaaaaaaaaaaaaaaa&quot;</p>` +
  `<script nonce="${n}">self.__next_f.push([1,"{\\"nonce\\":\\"${n}\\"}"])</script></body></html>`;

const run = (body: string, init: ResponseInit, method = "GET") =>
  freshNonce(new Request("https://shop.test/", { method }), { next: async () => new Response(body, init) });

describe("cached pages", () => {
  it("get a new nonce in the page and in the policy, even when the two started out different", () => {
    const out = withFreshNonce(page(old), contentSecurityPolicy("from-the-proxy", false), "new")!;
    expect(out.html).toBe(page("new"));
    expect(out.policy).toBe(contentSecurityPolicy("new", false));
  });

  it("are left alone when there is no nonce to replace", () => {
    expect(withFreshNonce("<p>hello</p>", contentSecurityPolicy("n", false), "new")).toBeNull();
    expect(withFreshNonce(page(old), "default-src 'self'", "new")).toBeNull();
  });

  it("never reach two visitors with the same nonce", async () => {
    const init = {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "content-security-policy": contentSecurityPolicy(old, false),
        etag: '"x"',
      },
    };
    const [a, b] = await Promise.all([run(page(old), init), run(page(old), init)]);
    const nonces = await Promise.all(
      [a, b].map(async (r) => {
        const nonce = /'nonce-([^']+)'/.exec(r.headers.get("content-security-policy")!)![1];
        expect(await r.text()).toBe(page(nonce));
        expect(r.headers.get("etag")).toBeNull();
        return nonce;
      }),
    );
    expect(new Set([old, ...nonces]).size).toBe(3);
  });

  it("pass through anything that is not a page, and keep the status", async () => {
    const data = await run("nonce", { headers: { "content-type": "text/x-component" } });
    expect(await data.text()).toBe("nonce");
    const missing = await run(page(old), {
      status: 404,
      headers: { "content-type": "text/html", "content-security-policy": contentSecurityPolicy(old, false) },
    });
    expect(missing.status).toBe(404);
  });

  it("are the same pages in next.config.ts and netlify.toml, or scripts would be refused", () => {
    const config = readFileSync("next.config.ts", "utf8").split("cachedPages: [")[1].split("\n];")[0];
    const cached = [...config.matchAll(/^ {2}\["([^"]+)"/gm)].map((m) => m[1].replace(":slug", "*"));
    const toml = readFileSync("netlify.toml", "utf8");
    const edge = [...toml.matchAll(/function = "fresh-nonce"\n {2}path = "([^"]+)"/g)].map((m) => m[1]);
    expect(cached.length).toBeGreaterThan(5);
    expect(edge.toSorted()).toEqual(cached.toSorted());
  });
});
