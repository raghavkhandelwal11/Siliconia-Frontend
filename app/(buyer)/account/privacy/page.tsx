"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { PrivacyPage } from "@/components/privacy/PrivacyPage";

export default function Page() {
  return (
    <RoleGuard>
      <PrivacyPage />
    </RoleGuard>
  );
}
