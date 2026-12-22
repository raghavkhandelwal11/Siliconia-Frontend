"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, api, apiBaseUrl, readCookie, unwrap } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { ok, type Row } from "@/lib/query";

export type ReviewPage = components["schemas"]["ReviewPage"];

export type CreatorReviews = components["schemas"]["CreatorReviewList"]["items"];

export type Card = components["schemas"]["Card"];

export function useReviews(productId: string, sort: "recent" | "helpful", page: number) {
  return useQuery({
    queryKey: ["reviews", productId, sort, page],
    queryFn: async () =>
      unwrap(await api.GET("/products/{id}/reviews", { params: { path: { id: productId }, query: { sort, page } } })),
  });
}

export function useCreatorReviews(productId: string) {
  return useQuery({
    queryKey: ["creator-reviews", productId],
    queryFn: async () =>
      unwrap(await api.GET("/products/{id}/creator-reviews", { params: { path: { id: productId } } })).items,
  });
}

export function useCards(kind: "week" | "forYou" | "together", productId = "", enabled = true) {
  return useQuery({
    queryKey: ["cards", kind, productId],
    enabled,
    queryFn: async () =>
      unwrap(
        kind === "week"
          ? await api.GET("/home/products-of-week")
          : kind === "forYou"
            ? await api.GET("/home/for-you")
            : await api.GET("/products/{id}/bought-together", { params: { path: { id: productId } } }),
      ).items,
  });
}

/** Uploads a review photo (raw body, like the seller image upload). */
export async function uploadReviewImage(file: File): Promise<{ id: string; url: string }> {
  const csrf = readCookie("sx_csrf");
  const res = await fetch(`${apiBaseUrl()}/uploads/review-images`, {
    method: "POST",
    body: file,
    credentials: "include",
    headers: csrf ? { "X-CSRF-Token": csrf } : {},
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.code ?? "", body.detail ?? body.title ?? "Upload failed");
  return body;
}

export function useMyReviewedItems(enabled = true) {
  return useQuery({
    queryKey: ["reviewed-items"],
    enabled,
    queryFn: async () => unwrap(await api.GET("/me/reviewed-items")).items as unknown as string[],
  });
}

export function useWriteReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { itemId: string; rating: number; title: string; body: string; photoIds: string[] }) =>
      unwrap(
        await api.POST("/order-items/{id}/review", {
          params: { path: { id: v.itemId } },
          body: { rating: v.rating, title: v.title, body: v.body, photoIds: v.photoIds },
        }),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviewed-items"] }),
  });
}

export const reviewsApi = {
  helpful: async (id: string) => ok(await api.POST("/reviews/{id}/helpful", { params: { path: { id } } })),
  report: async (id: string, reason: string) =>
    ok(await api.POST("/reviews/{id}/report", { params: { path: { id } }, body: { reason } })),
  vote: async (id: string, value: -1 | 0 | 1) =>
    ok(await api.POST("/creator-reviews/{id}/vote", { params: { path: { id } }, body: { value } })),
  feedback: async (
    id: string,
    category: "QUALITY" | "FEATURE" | "PACKAGING" | "DOCUMENTATION" | "OTHER",
    body: string,
  ) => ok(await api.POST("/products/{id}/feedback", { params: { path: { id } }, body: { category, body } })),
  sellerFeedback: async () => unwrap(await api.GET("/seller/feedback")).items as Row[],
  replyFeedback: async (id: string, reply: string) =>
    ok(await api.POST("/seller/feedback/{id}/reply", { params: { path: { id } }, body: { reply } })),
  reported: async () => unwrap(await api.GET("/admin/reviews/reported")).items as Row[],
  moderate: async (id: string, publish: boolean) =>
    ok(await api.POST("/admin/reviews/{id}/moderate", { params: { path: { id } }, body: { publish } })),
};
