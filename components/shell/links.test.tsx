import { readdirSync } from "node:fs";
import { join } from "node:path";
import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Highlights } from "@/components/home/Highlights";
import { renderWithProviders } from "@/test/render";
import { Footer } from "./Footer";

// Every address the app has a page for, as patterns: "/legal/[kind]" matches
// "/legal/terms". Route groups such as "(public)" are not part of the address.
const routes = readdirSync(join(process.cwd(), "app"), { recursive: true, encoding: "utf8" })
  .filter((f) => /(^|\/)page\.tsx$/.test(f))
  .map(
    (f) =>
      "/" +
      f
        .split("/")
        .slice(0, -1)
        .filter((part) => !part.startsWith("("))
        .join("/"),
  )
  .map((r) => new RegExp(`^${r.replace(/\[[^\]]+\]/g, "[^/]+")}$`));

it("every footer and home page highlight link has a page", () => {
  renderWithProviders(
    <>
      <Highlights />
      <Footer testMode={false} />
    </>,
  );
  const paths = screen.getAllByRole("link").map((a) => a.getAttribute("href")!.split(/[?#]/)[0]);
  expect(paths.length).toBeGreaterThan(10);
  expect(paths.filter((p) => !routes.some((r) => r.test(p)))).toEqual([]);
});
