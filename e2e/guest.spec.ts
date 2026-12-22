import { expect, test } from "@playwright/test";
import { addToCart, expectAccessible, inStockSlug, newPhone, signIn } from "./helpers";

// A visitor browses, searches, opens a product and fills a cart without signing in.
test("guest browses, searches and fills a cart", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Journey" })).toBeVisible();
  await expectAccessible(page, "home");

  await page.goto("/search?q=power%20bank");
  await expect(page.getByRole("heading", { name: /power bank/i })).toBeVisible();
  await expectAccessible(page, "search");

  await page.goto(`/p/${await inStockSlug(page.request)}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectAccessible(page, "product page");
  await addToCart(page);

  await page.goto("/cart");
  await expect(page.getByRole("link", { name: "Proceed to checkout" })).toBeVisible();
  await expectAccessible(page, "cart");

  await page.goto("/journey");
  await expect(page.getByRole("heading", { name: "Our journey" })).toBeVisible();
  await expectAccessible(page, "journey");

  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: "We couldn't find that page" })).toBeVisible();
});

// Guests are marked after one refused refresh, then pages ask nothing about
// sessions; signing in removes the mark and the session survives (T9.3).
test("a guest costs no session calls, then signs in and stays signed in", async ({ page }) => {
  let calls: string[] = [];
  page.on("request", (r) => {
    const path = new URL(r.url()).pathname;
    if (/\/(me|auth\/refresh|me\/legal\/pending)$/.test(path)) calls.push(path);
  });
  const mark = async () => (await page.context().cookies()).some((c) => c.name === "sx_guest");

  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.goto("/categories");
  await expect.poll(mark).toBe(true);

  calls = [];
  await page.goto("/search?q=phone");
  await page.waitForLoadState("networkidle");
  expect(calls).toEqual([]);

  await signIn(page, newPhone(), "BUYER");
  expect(await mark()).toBe(false);
  // The access cookie runs out: the refresh cookie must still renew the session.
  await page.context().clearCookies({ name: "sx_at" });
  const renewed = page.waitForResponse((r) => r.url().endsWith("/auth/refresh") && r.ok());
  await page.goto("/");
  await renewed;
  expect(await mark()).toBe(false);
});

// Netlify adds a comment and blank lines to <head>; React must still accept the
// server's HTML instead of redrawing the page. The saved theme applies too.
test("page hydrates when the host adds text to the head", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("sx-theme", "dark"));
  await page.route("/", async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace("<head>", "<head>\n\n<!-- added by the host -->\n");
    await route.fulfill({ response: res, body: body.replace(/(<meta charSet[^>]*>)/, "$1\n\n<!-- host -->\n") });
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});
