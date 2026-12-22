import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { stubApi } from "@/test/fetch";
import { renderWithProviders } from "@/test/render";
import { FeatureSwitches } from "@/components/admin/FeatureSwitches";

it("turns a feature on for a share of accounts", async () => {
  const path = "/admin/config/features.recommendations";
  const calls = stubApi([{ method: "PUT", path, status: 204 }]);
  renderWithProviders(
    <FeatureSwitches rows={[{ key: "features.recommendations", value: { mode: "on" }, version: 3 }]} />,
  );
  const user = userEvent.setup();
  await user.selectOptions(screen.getByLabelText("Picked for you and Bought together"), "On for a share of accounts");
  const percent = screen.getByLabelText("Percent of accounts");
  await user.clear(percent);
  await user.type(percent, "25");
  await user.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(calls.some((c) => c.method === "PUT")).toBe(true));
  expect(
    await calls
      .find((c) => c.method === "PUT")!
      .clone()
      .json(),
  ).toEqual({ value: { mode: "percent", percent: 25 }, version: 3 });
});
