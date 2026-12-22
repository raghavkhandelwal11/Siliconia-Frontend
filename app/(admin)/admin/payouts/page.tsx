import type { Metadata } from "next";
import { AdminPayouts } from "@/components/admin/AdminPayouts";

export const metadata: Metadata = { title: "Payouts" };

export default function Page() {
  return <AdminPayouts />;
}
