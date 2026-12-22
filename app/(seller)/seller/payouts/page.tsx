import type { Metadata } from "next";
import { SellerPayouts } from "@/components/seller/SellerPayouts";

export const metadata: Metadata = { title: "Payouts" };

export default function Page() {
  return <SellerPayouts />;
}
