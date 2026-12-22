import type { Metadata } from "next";
import { SellerProgrammes } from "@/components/programmes/SellerProgrammes";

export const metadata: Metadata = { title: "Creators and promoters" };

export default function Page() {
  return <SellerProgrammes />;
}
