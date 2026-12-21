import type { Metadata } from "next";
import { GrievanceQueue } from "@/components/privacy/GrievanceQueue";

export const metadata: Metadata = { title: "Grievances" };

export default function Page() {
  return <GrievanceQueue />;
}
