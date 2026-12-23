"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Reads and writes listing filters in the URL (the single source of truth). */
export function useFilters() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const set = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `${path}?${qs}` : path, { scroll: false });
  };
  return { params, set };
}
