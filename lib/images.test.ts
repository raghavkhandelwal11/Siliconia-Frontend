import { describe, expect, it } from "vitest";
import { sizedUrl, srcSet } from "./images";

describe("photo sizes", () => {
  const src = "/api/v1/media/products/2026/12/a-b.jpg";
  it("lists the smaller copies, and the original only when it is larger", () => {
    expect(sizedUrl(src, 480)).toBe("/api/v1/media/products/2026/12/a-b-480.webp");
    expect(srcSet(src)).toBe(
      [160, 480, 960].map((w) => `/api/v1/media/products/2026/12/a-b-${w}.webp ${w}w`).join(", "),
    );
    expect(srcSet(src, 1600)).toMatch(/a-b\.jpg 1600w$/);
    expect(srcSet(src, 700)).not.toContain(".jpg");
  });
  it("leaves other addresses alone", () => {
    expect(sizedUrl("blob:https://x/1", 480)).toBe("blob:https://x/1");
    expect(srcSet("https://cdn.example/a.jpg")).toBeUndefined();
  });
});
