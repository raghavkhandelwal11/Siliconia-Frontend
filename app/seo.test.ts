import { expect, it, vi } from "vitest";
import robots from "./robots";
import sitemap from "./sitemap";

const reply = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

it("stays out of search results until SITE_INDEXING is on", async () => {
  expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
  expect(await sitemap()).toEqual([]);
});

it("lists pages, categories and every product once indexing is on", async () => {
  vi.stubEnv("SITE_INDEXING", "true");
  vi.stubEnv("SITE_URL", "https://shop.test/");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.includes("/categories"))
        return reply({ categories: [{ slug: "mobiles", children: [{ slug: "phones" }] }] });
      return url.includes("cursor=two")
        ? reply({ items: [{ slug: "b" }] })
        : reply({ items: [{ slug: "a" }], nextCursor: "two" });
    }),
  );
  const urls = (await sitemap()).map((u) => u.url);
  expect(urls).toEqual(
    expect.arrayContaining([
      "https://shop.test",
      "https://shop.test/c/phones",
      "https://shop.test/p/a",
      "https://shop.test/p/b",
    ]),
  );
  expect(robots()).toMatchObject({ sitemap: "https://shop.test/sitemap.xml" });
  vi.unstubAllEnvs();
});
