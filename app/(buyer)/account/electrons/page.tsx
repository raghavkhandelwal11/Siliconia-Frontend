import { RoleGuard } from "@/components/auth/RoleGuard";
import { ElectronsPage } from "@/components/membership/ElectronsPage";

export default function Page() {
  return (
    <RoleGuard>
      <ElectronsPage />
    </RoleGuard>
  );
}
