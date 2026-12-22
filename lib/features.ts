import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api/client";
import type { paths } from "@/lib/api/schema";

export type FeatureKey = keyof paths["/features"]["get"]["responses"]["200"]["content"]["application/json"]["features"];
export type FeatureRule = { mode: "on" | "off" | "percent" | "accounts"; percent?: number; accounts?: string[] };

/** Whether a switched feature is on for this visitor (T10.5). On until we know. */
export function useFeature(key: FeatureKey): boolean {
  const q = useQuery({
    queryKey: ["features"],
    queryFn: async () => unwrap(await api.GET("/features")).features,
    staleTime: 60_000,
  });
  return q.data?.[key] ?? true;
}
