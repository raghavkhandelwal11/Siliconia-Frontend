import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import freshNonce from "../netlify/edge-functions/fresh-nonce";
import { proxy } from "../proxy";
import { withNonce } from "./freshNonce";

const old = "b2xkLW5vbmNlLW9sZC1ub25jZQ==";
const page = (n: string) =>
  `<!DOCTYPE html><html><head><link rel="stylesheet" href="/a.css" nonce="${n}"/></head><body>` +
  `<script nonce="${n}">theme()</script><p>nonce=&quot;aaaaaaaaaaaaaaaaaaaaaaaa&quot;</p>` +
  `<script nonce="${n}">self.__next_f.push([1,"{\\"nonce\\":\\"${n}\\"}"])</script></body></html>`;

const run = (body: string, contentType: string, nonce: string, status = 200) =>
  freshNonce(new Request("https://shop.test/", { headers: { "x-nonce": nonce } }), {
    next: async () => new Response(body, { status, headers: { "content-type": contentType, etag: '"x"' } }),
  });

describe("cached pages", () => {
  it("carry the nonce proxy.ts put in this visitor's policy, everywhere", async () => {
    for (const visit of ["one", "two"]) {
      const visitor = proxy(new NextRequest(`https://shop.test/?${visit}`));
      const nonce = visitor.headers.get("x-middleware-request-x-nonce")!;
      const res = await run(page(old), "text/html; charset=utf-8", nonce);
      expect(await res.text()).toBe(page(nonce));
      expect(visitor.headers.get("content-security-policy")).toContain(`'nonce-${nonce}'`);
      expect(res.headers.get("etag")).toBeNull();
    }
  });

  it("are left alone when they hold no nonce", () => {
    expect(withNonce("<p>hello</p>", "new")).toBe("<p>hello</p>");
  });

  it("pass through anything that is not a page, and keep the status", async () => {
    expect(await (await run(page(old), "text/x-component", "new")).text()).toBe(page(old));
    expect((await run(page(old), "text/html", "new", 404)).status).toBe(404);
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
