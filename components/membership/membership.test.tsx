import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { browser } from "@/lib/checkout";
import { stubApi } from "@/test/fetch";
import { renderWithProviders } from "@/test/render";
import { ElectronsPage } from "@/components/membership/ElectronsPage";
import { MembershipPage } from "@/components/membership/MembershipPage";

afterEach(() => vi.restoreAllMocks());

describe("Membership and Electrons", () => {
  it("buys membership partly with Electrons and goes to the payment page", async () => {
    const go = vi.spyOn(browser, "go").mockImplementation(() => {});
    const calls = stubApi([
      {
        method: "GET",
        path: "/membership",
        body: { status: "NONE", isMember: false, autoRenew: false, hasMandate: false, feePaise: 65000 },
      },
      { method: "GET", path: "/electrons", body: { available: 100, pending: 0 } },
      {
        method: "POST",
        path: "/membership/purchase",
        body: { purchaseId: "p1", status: "PENDING_PAYMENT", checkoutUrl: "/pay/checkout/x" },
      },
    ]);
    renderWithProviders(<MembershipPage />);
    const user = userEvent.setup();
    expect(await screen.findByRole("button", { name: "Pay ₹650" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Pay ₹650" }));
    await waitFor(() => expect(go).toHaveBeenCalledWith("/pay/checkout/x"));
    expect(
      await calls
        .find((c) => c.method === "POST")!
        .clone()
        .json(),
    ).toEqual({ electrons: 0, autoRenew: true });
  });

  it("shows balances and history", async () => {
    stubApi([
      {
        method: "GET",
        path: "/electrons",
        body: { available: 56, pending: 12, nextExpiry: { amount: 56, at: "2027-12-02T00:00:00Z" } },
      },
      {
        method: "GET",
        path: "/electrons/ledger",
        body: {
          items: [
            { id: "e1", type: "MATURE", amount: 56, refType: "ORDER_ITEM", refId: "i1", at: "2026-12-02T00:00:00Z" },
          ],
        },
      },
    ]);
    renderWithProviders(<ElectronsPage />);
    expect(await screen.findByText("Worth ₹56 off your orders")).toBeInTheDocument();
    expect(await screen.findByText("Now available")).toBeInTheDocument();
    expect(screen.getByText("+56")).toBeInTheDocument();
  });
});
