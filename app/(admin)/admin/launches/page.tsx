import type { Metadata } from "next";
import { AdminLaunches } from "@/components/launches/AdminLaunches";

export const metadata: Metadata = { title: "Launches" };

export default function Page() {
  return <AdminLaunches />;
}
