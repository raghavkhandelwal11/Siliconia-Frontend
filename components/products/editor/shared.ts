"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { type ProductEditor as Product, productKey, productsKey } from "@/lib/products";

export const message = (e: unknown, fallback: string) => (e instanceof ApiError ? e.message : fallback);

export function useSave(id: string) {
  const qc = useQueryClient();
  return (p: Product) => {
    qc.setQueryData(productKey(id), p);
    void qc.invalidateQueries({ queryKey: productsKey });
  };
}
