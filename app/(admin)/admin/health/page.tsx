import type { Metadata } from "next";
import { AdminHealth } from "@/components/admin/AdminHealth";

export const metadata: Metadata = { title: "Health" };

export default function Page() {
  return <AdminHealth />;
}
