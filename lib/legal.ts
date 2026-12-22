"use client";

import { api, unwrap } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { ok } from "@/lib/query";

export type LegalDoc = components["schemas"]["LegalDoc"];

type LegalKind = "TERMS" | "PRIVACY" | "SELLER_TERMS" | "CREATOR_TERMS" | "RETURNS";

export const legalApi = {
  legal: async (kind: string) => unwrap(await api.GET("/legal/{kind}", { params: { path: { kind } } })),
  pendingLegal: async () => unwrap(await api.GET("/me/legal/pending")).items,
  acceptLegal: async (docIds: string[]) => ok(await api.POST("/me/legal/accept", { body: { docIds } })),
  legalDocs: async () => unwrap(await api.GET("/admin/legal")).items,
  publishLegal: async (v: { kind: LegalKind; title: string; bodyMd: string }) =>
    unwrap(await api.POST("/admin/legal", { body: v })),
};
