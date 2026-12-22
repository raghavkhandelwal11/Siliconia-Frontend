import { Suspense } from "react";
import { CreatorPortal } from "@/components/programmes/CreatorPortal";

export default function Page() {
  return (
    <Suspense>
      <CreatorPortal />
    </Suspense>
  );
}
