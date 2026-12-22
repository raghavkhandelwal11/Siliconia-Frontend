"use client";

import { api, unwrap } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type Payout = components["schemas"]["Payout"];

export const payoutsApi = {
  sellerPayouts: async () => unwrap(await api.GET("/seller/payouts")).items,
};
