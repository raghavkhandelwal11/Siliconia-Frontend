import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { stubApi } from "@/test/fetch";
import { renderWithProviders } from "@/test/render";
import { SellerProgrammes } from "@/components/programmes/SellerProgrammes";

describe("SellerProgrammes", () => {
  it("approves a demo request", async () => {
    const calls = stubApi([
      {
        method: "GET",
        path: "/seller/demo-requests",
        body: { items: [{ id: "d1", productName: "Volt Cell", creatorName: "Kiran", status: "REQUESTED" }] },
      },
      { method: "GET", path: "/seller/promoters", body: { items: [] } },
      { method: "GET", path: "/seller/feedback", body: { items: [] } },
      { method: "POST", path: "/seller/demo-requests/d1/decision", status: 204 },
    ]);
    renderWithProviders(<SellerProgrammes />);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Approve and ship" }));
    await waitFor(() => expect(calls.some((c) => c.method === "POST")).toBe(true));
    expect(
      await calls
        .find((c) => c.method === "POST")!
        .clone()
        .json(),
    ).toEqual({ approve: true, reason: "" });
  });
});
