"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type Balance = components["schemas"]["ElectronsBalance"];

export type LedgerEntry = components["schemas"]["LedgerEntry"];

export type Membership = components["schemas"]["Membership"];

export function useBalance(enabled = true) {
  return useQuery({ queryKey: ["electrons"], queryFn: async () => unwrap(await api.GET("/electrons")), enabled });
}

export function useLedger() {
  return useQuery({
    queryKey: ["electrons-ledger"],
    queryFn: async () => unwrap(await api.GET("/electrons/ledger")).items,
  });
}

/** Membership status; polls while a just-paid purchase is being confirmed. */
export function useMembership(enabled = true, confirming = false) {
  return useQuery({
    queryKey: ["membership"],
    queryFn: async () => unwrap(await api.GET("/membership")),
    enabled,
    refetchInterval: (q) => (confirming && !q.state.data?.isMember ? 2000 : false),
  });
}

export function useBuyMembership() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { electrons: number; autoRenew: boolean }) =>
      unwrap(await api.POST("/membership/purchase", { body: v })),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["membership"] });
      void qc.invalidateQueries({ queryKey: ["electrons"] });
    },
  });
}

export function useAutoRenew() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (autoRenew: boolean) => unwrap(await api.PATCH("/membership", { body: { autoRenew } })),
    onSuccess: (m) => qc.setQueryData(["membership"], m),
  });
}
