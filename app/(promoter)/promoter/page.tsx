import { Suspense } from "react";
import { PromoterPortal } from "@/components/programmes/PromoterPortal";

export default function Page() {
  return (
    <Suspense>
      <PromoterPortal />
    </Suspense>
  );
}
