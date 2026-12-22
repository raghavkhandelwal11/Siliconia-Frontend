"use client";

import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { ok, type Row } from "@/lib/query";

export type CreatorApplication = components["schemas"]["CreatorApplication"];

export type Social = components["schemas"]["Social"];

export function usePromoters(productId: string) {
  return useQuery({
    queryKey: ["promoters", productId],
    queryFn: async () =>
      unwrap(await api.GET("/products/{id}/promoters", { params: { path: { id: productId } } })).items as Row[],
  });
}

export const programmesApi = {
  creator: async () => unwrap(await api.GET("/creator/application")),
  saveCreator: async (b: { niche: string; bio: string; socials: Social[] }) =>
    unwrap(await api.PUT("/creator/application", { body: b })),
  submitCreator: async () => unwrap(await api.POST("/creator/application/submit", { body: { acceptTerms: true } })),
  kyc: async (b: { pan: string; account: string; ifsc: string }) => unwrap(await api.POST("/creator/kyc", { body: b })),
  demos: async () => unwrap(await api.GET("/creator/demo-requests")).items as Row[],
  requestDemo: async (productId: string, note: string) =>
    unwrap(await api.POST("/creator/demo-requests", { body: { productId, note } })),
  postReview: async (b: { productId: string; rating: number; body: string; videos: string[] }) =>
    unwrap(await api.POST("/creator/reviews", { body: b })),
  myReviews: async () => unwrap(await api.GET("/creator/reviews")).items as Row[],
  earnings: async () => unwrap(await api.GET("/creator/earnings")).items as Row[],
  cashouts: async () => unwrap(await api.GET("/creator/cashouts")).items as Row[],
  cashout: async (electrons: number) => unwrap(await api.POST("/creator/cashouts", { body: { electrons } })),
  cancelCashout: async (id: string) => ok(await api.DELETE("/creator/cashouts/{id}", { params: { path: { id } } })),
  savePromoter: async (b: { type: "INDIVIDUAL" | "COMPANY"; displayName: string }) =>
    ok(await api.PUT("/promoter/application", { body: b })),
  promoter: async () => unwrap(await api.GET("/promoter/dashboard")) as Row,
  invest: async (sellerId: string, proof: string) =>
    ok(await api.POST("/promoter/investments", { body: { sellerId, proof } })),
  promote: async (id: string, on: boolean) =>
    ok(
      on
        ? await api.PUT("/promoter/products/{id}/promotion", { params: { path: { id } } })
        : await api.DELETE("/promoter/products/{id}/promotion", { params: { path: { id } } }),
    ),
  sellerDemos: async () => unwrap(await api.GET("/seller/demo-requests")).items as Row[],
  decideDemo: async (id: string, approve: boolean, reason = "") =>
    ok(await api.POST("/seller/demo-requests/{id}/decision", { params: { path: { id } }, body: { approve, reason } })),
  sellerPromoters: async () => unwrap(await api.GET("/seller/promoters")).items as Row[],
  confirmPromoter: async (id: string, confirm: boolean) =>
    ok(await api.POST("/seller/promoters/{id}/confirm", { params: { path: { id } }, body: { confirm } })),
  reward: async (id: string, electronsPerUnit: number) =>
    ok(
      await api.PUT("/seller/products/{id}/promoter-reward", { params: { path: { id } }, body: { electronsPerUnit } }),
    ),
  queue: async (role: "creators" | "promoters") =>
    unwrap(await api.GET("/admin/approvals/{role}", { params: { path: { role } } })).items as Row[],
  decide: async (role: "creators" | "promoters", id: string, approve: boolean, reason = "") =>
    ok(
      await api.POST("/admin/approvals/{role}/{id}/decision", {
        params: { path: { role, id } },
        body: { approve, reason },
      }),
    ),
  pools: async () => unwrap(await api.GET("/admin/reward-pools")).items as Row[],
  setPool: async (productId: string, period: string, size: number) =>
    unwrap(await api.PUT("/admin/reward-pools", { body: { productId, period, size } })),
};
