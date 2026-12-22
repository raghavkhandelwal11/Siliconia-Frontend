"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, apiBaseUrl } from "@/lib/api/client";

// Lists the API returns as plain objects (fields as stored).
export type Row = Record<string, unknown>;

/** Fails with the API's problem message for endpoints that return 204. */
export async function ok(res: { response: Response; error?: unknown }, fallback = "That didn't work. Try again.") {
  if (!res.response.ok) {
    const e = (res.error ?? {}) as { code?: string; detail?: string; title?: string };
    throw new ApiError(res.response.status, e.code ?? "", e.detail ?? e.title ?? fallback);
  }
}

/** Small action helper: run, then refresh the given query keys. */
export function useAct<T>(fn: (v: T) => Promise<unknown>, refresh: string[][]) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => refresh.forEach((k) => void qc.invalidateQueries({ queryKey: k })),
  });
}

export function useGet<T = Row[]>(key: string[], fn: () => Promise<T>, enabled = true) {
  return useQuery({ queryKey: key, queryFn: fn, enabled });
}

/** Link target for a CSV download (the session cookie goes with it). */
export const csvUrl = (path: string) => `${apiBaseUrl()}${path}`;
