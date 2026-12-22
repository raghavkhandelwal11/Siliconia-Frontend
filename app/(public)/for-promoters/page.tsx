import type { Metadata } from "next";
import { ProgrammePage } from "@/components/home/ProgrammePage";

export const metadata: Metadata = { title: "For Promoters" };

export default function Page() {
  return <ProgrammePage kind="promoters" />;
}
