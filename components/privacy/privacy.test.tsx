import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { stubApi } from "@/test/fetch";
import { nav, resetNav } from "@/test/navigation";
import type { Grievance } from "@/lib/privacy";
import { PrivacyPage } from "./PrivacyPage";
import { GrievanceQueue } from "./GrievanceQueue";

const grievance = (extra: Partial<Grievance> = {}): Grievance => ({
  id: "g1",
  number: "GR-K7Q2M9XA",
  contact: "+919812345678",
  subject: "Marketing texts",
  body: "I got texts I never agreed to.",
  status: "OPEN",
  acknowledgedAt: "2026-12-21T10:00:00Z",
  dueAt: "2027-01-20T10:00:00Z",
  createdAt: "2026-12-21T10:00:00Z",
  updatedAt: "2026-12-21T10:00:00Z",
  ...extra,
});

const check = (extra = {}) => ({
  blockers: [],
  signInAgain: false,
  allowed: true,
  retainedRecords: "Orders stay.",
  ...extra,
});

beforeEach(() => resetNav("/account/privacy"));

describe("PrivacyPage (T8.7)", () => {
  it("acknowledges a grievance with its number and answer-by date", async () => {
    const calls = stubApi([
      { method: "GET", path: "/me/grievances", body: { items: [] } },
      { method: "GET", path: "/me/deletion", body: check() },
      { method: "POST", path: "/me/grievances", status: 201, body: grievance() },
    ]);
    renderWithProviders(<PrivacyPage />);
    await userEvent.type(screen.getByLabelText("Subject"), "Marketing texts");
    await userEvent.type(screen.getByLabelText("What happened"), "I got texts I never agreed to.");
    await userEvent.click(screen.getByRole("button", { name: "Send grievance" }));
    expect(await screen.findByText(/Received as GR-K7Q2M9XA\. We will answer by/)).toBeInTheDocument();
    const post = calls.find((c) => c.method === "POST")!;
    expect(await post.json()).toEqual({ subject: "Marketing texts", body: "I got texts I never agreed to." });
  });

  it("lists what blocks deletion instead of offering it", async () => {
    stubApi([
      {
        method: "GET",
        path: "/me/grievances",
        body: { items: [grievance({ status: "RESOLVED", resolution: "Stopped them." })] },
      },
      { method: "GET", path: "/me/deletion", body: check({ blockers: ["orders still on their way to you"] }) },
    ]);
    renderWithProviders(<PrivacyPage />);
    expect(await screen.findByText(/orders still on their way to you/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Type DELETE to confirm")).not.toBeInTheDocument();
    expect(screen.getByText("Stopped them.")).toBeInTheDocument();
  });

  it("asks for a fresh sign-in, then deletes only once DELETE is typed", async () => {
    stubApi([
      { method: "GET", path: "/me/grievances", body: { items: [] } },
      { method: "GET", path: "/me/deletion", body: check({ signInAgain: true }) },
    ]);
    const first = renderWithProviders(<PrivacyPage />);
    expect(await screen.findByRole("link", { name: "Sign in again" })).toHaveAttribute(
      "href",
      "/auth/sign-in?next=/account/privacy",
    );
    first.unmount();

    const calls = stubApi([
      { method: "GET", path: "/me/grievances", body: { items: [] } },
      { method: "GET", path: "/me/deletion", body: check() },
      { method: "POST", path: "/me/delete", status: 204 },
    ]);
    renderWithProviders(<PrivacyPage />);
    const button = await screen.findByRole("button", { name: "Delete my account for ever" });
    expect(button).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Type DELETE to confirm"), "DELETE");
    await userEvent.click(button);
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/"));
    expect(calls.some((c) => c.method === "POST" && c.url.endsWith("/me/delete"))).toBe(true);
  });
});

describe("GrievanceQueue (T8.7)", () => {
  it("resolves a grievance with an answer", async () => {
    const calls = stubApi([
      { method: "GET", path: "/admin/grievances", body: { items: [grievance()] } },
      {
        method: "POST",
        path: "/admin/grievances/g1",
        body: grievance({ status: "RESOLVED", resolution: "We stopped the texts." }),
      },
    ]);
    renderWithProviders(<GrievanceQueue />);
    await userEvent.type(await screen.findByLabelText("Answer"), "We stopped the texts.");
    await userEvent.click(screen.getByRole("button", { name: "Send answer and close" }));
    await waitFor(() => expect(calls.some((c) => c.method === "POST")).toBe(true));
    const post = calls.find((c) => c.method === "POST")!;
    expect(await post.json()).toEqual({ status: "RESOLVED", resolution: "We stopped the texts." });
  });
});
