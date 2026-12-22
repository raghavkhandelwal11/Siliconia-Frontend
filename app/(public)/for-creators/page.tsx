import type { Metadata } from "next";
import { ProgrammePage } from "@/components/home/ProgrammePage";

export const metadata: Metadata = { title: "For Content Creators" };

export default function Page() {
  return <ProgrammePage kind="creators" />;
}
