"use client";

import { useEffect, type RefObject } from "react";

// Closes a <details> dropdown when the user clicks or taps anywhere outside it,
// presses Escape, or (for keyboard users) moves focus out of it.
export function useDismiss(ref: RefObject<HTMLDetailsElement | null>) {
  useEffect(() => {
    const close = () => {
      const el = ref.current;
      if (el?.open) el.removeAttribute("open");
    };
    const onPointer = (e: PointerEvent) => {
      const el = ref.current;
      if (el?.open && !el.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      const el = ref.current;
      if (e.key === "Escape" && el?.open) {
        close();
        el.querySelector("summary")?.focus();
      }
    };
    const onFocus = (e: FocusEvent) => {
      const el = ref.current;
      if (el?.open && e.target instanceof Node && !el.contains(e.target)) close();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
    };
  }, [ref]);
}
