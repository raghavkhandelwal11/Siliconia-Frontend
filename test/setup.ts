import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { nav, resetNav } from "./navigation";

vi.mock("next/navigation", () => ({
  useRouter: () => nav,
  usePathname: () => nav.pathname,
  useSearchParams: () => nav.search,
}));

// Tests start as a browser that may be signed in; a guest test clears this.
beforeEach(() => {
  document.cookie = "sx_csrf=test; path=/";
});

afterEach(() => {
  cleanup();
  resetNav();
  vi.unstubAllGlobals();
  document.cookie.split("; ").forEach((c) => {
    const name = c.split("=")[0];
    if (name) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  });
});
