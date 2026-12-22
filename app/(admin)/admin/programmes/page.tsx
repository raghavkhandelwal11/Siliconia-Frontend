import type { Metadata } from "next";
import { AdminProgrammes } from "@/components/programmes/AdminProgrammes";

export const metadata: Metadata = { title: "Programmes" };

export default function Page() {
  return <AdminProgrammes />;
}
