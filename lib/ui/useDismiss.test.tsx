import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { useDismiss } from "./useDismiss";

function Menu() {
  const ref = useRef<HTMLDetailsElement>(null);
  useDismiss(ref);
  return (
    <div>
      <details ref={ref} open data-testid="menu">
        <summary>Open</summary>
        <button type="button">Inside</button>
      </details>
      <p>Outside</p>
    </div>
  );
}

describe("useDismiss", () => {
  it("stays open on a click inside", () => {
    render(<Menu />);
    fireEvent.pointerDown(screen.getByText("Inside"));
    expect((screen.getByTestId("menu") as HTMLDetailsElement).open).toBe(true);
  });
  it("closes on a click outside", () => {
    render(<Menu />);
    fireEvent.pointerDown(screen.getByText("Outside"));
    expect((screen.getByTestId("menu") as HTMLDetailsElement).open).toBe(false);
  });
  it("closes on Escape", () => {
    render(<Menu />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect((screen.getByTestId("menu") as HTMLDetailsElement).open).toBe(false);
  });
});
