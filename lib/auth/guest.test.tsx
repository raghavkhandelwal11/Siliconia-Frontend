import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { AccountMenu } from "@/components/auth/AccountMenu";
import { LegalPrompt } from "@/components/legal/LegalPrompt";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { stubApi } from "@/test/fetch";
import { renderWithProviders } from "@/test/render";

it.each([
  ["first visit", "sx_csrf=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/"],
  ["known guest", "sx_guest=1; path=/"],
])("a guest's page asks nothing about sessions (%s)", async (_name, cookie) => {
  document.cookie = cookie;
  const calls = stubApi([]);
  renderWithProviders(
    <>
      <AccountMenu />
      <NotificationBell />
      <LegalPrompt />
    </>,
  );
  expect(await screen.findByRole("link", { name: "Sign in" })).toBeInTheDocument();
  await new Promise((r) => setTimeout(r, 20));
  expect(calls).toHaveLength(0);
});
