import { expect, it, vi } from "vitest";
import { reportError, toReport } from "./errors";

it("reports faults without the query string, and leaves out noise", () => {
  const e = Object.assign(new Error("x is undefined"), { digest: "42" });
  expect(toReport(e, "/search?q=secret#top")).toMatchObject({
    message: "x is undefined",
    path: "/search",
    digest: "42",
  });
  for (const noise of ["Failed to fetch", "Load failed", "Script error.", "ResizeObserver loop limit exceeded"]) {
    expect(toReport(new Error(noise))).toBeNull();
  }
  const ext = new Error("boom");
  ext.stack = "at chrome-extension://abc/content.js:1";
  expect(toReport(ext)).toBeNull();
  expect(toReport("just text")).toMatchObject({ message: "just text" });
});

it("sends each error once and stops after a few", () => {
  const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetch);
  reportError(new Error("one"));
  reportError(new Error("one"));
  expect(fetch).toHaveBeenCalledTimes(1);
  for (let i = 0; i < 20; i++) reportError(new Error(`error ${i}`));
  expect(fetch).toHaveBeenCalledTimes(5);
  expect(String(fetch.mock.calls[0][0])).toContain("/api/v1/client-errors");
});
