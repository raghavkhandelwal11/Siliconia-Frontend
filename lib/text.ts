import { ApiError } from "@/lib/api/client";

export const str = (v: unknown) => (v == null ? "" : String(v));

export const errText = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

export const num = (v: unknown) => Number(v ?? 0);
