import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { stubApi } from "@/test/fetch";
import type { Account } from "@/lib/api/client";
import { AccountSettings } from "./AccountSettings";

const account: Account = {
  id: "a1",
  role: "BUYER",
  name: "Asha Rao",
  email: "asha@example.com",
  phone: "+919812345678",
  phoneVerified: true,
  approval: "APPROVED",
  mfaVerified: false,
  createdAt: "2026-11-26T10:00:00Z",
};

describe("AccountSettings, your data (T8.6)", () => {
  it("downloads everything stored about the account as a file", async () => {
    const calls = stubApi([
      { method: "GET", path: "/me/sessions", body: { items: [] } },
      {
        method: "GET",
        path: "/me/export",
        body: { exportedAt: "2026-12-21T00:00:00Z", about: "", data: {}, maskedIdentifiers: {} },
      },
    ]);
    const created = vi.fn(() => "blob:x");
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: created, revokeObjectURL: vi.fn() }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    renderWithProviders(<AccountSettings account={account} />);

    await userEvent.click(screen.getByRole("button", { name: "Download my data" }));
    await waitFor(() => expect(click).toHaveBeenCalled());
    expect(calls.some((c) => c.url.endsWith("/me/export"))).toBe(true);
    expect(created).toHaveBeenCalled();
  });

  it("offers to change a verified number", () => {
    stubApi([{ method: "GET", path: "/me/sessions", body: { items: [] } }]);
    renderWithProviders(<AccountSettings account={account} />);
    expect(screen.getByRole("link", { name: "Change" })).toHaveAttribute("href", "/auth/verify-phone?next=/account");
  });
});
