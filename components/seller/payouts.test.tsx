import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { stubApi } from "@/test/fetch";
import { renderWithProviders } from "@/test/render";
import { SellerPayouts } from "@/components/seller/SellerPayouts";

describe("SellerPayouts", () => {
  it("shows net, breakdown and a failed transfer", async () => {
    stubApi([
      {
        method: "GET",
        path: "/seller/payouts",
        body: {
          items: [
            {
              id: "p1",
              batchId: "b1",
              grossPaise: 100000,
              commissionPaise: 8000,
              tdsPaise: 100,
              netPaise: 91900,
              status: "FAILED",
              failureReason: "Invalid account",
              createdAt: "2026-11-30T00:00:00Z",
            },
          ],
        },
      },
    ]);
    renderWithProviders(<SellerPayouts />);
    expect(await screen.findByText("₹919")).toBeInTheDocument();
    expect(screen.getByText(/Invalid account/)).toBeInTheDocument();
    expect(screen.getByText("Sales ₹1,000 − commission ₹80 − TDS ₹1")).toBeInTheDocument();
  });
});
