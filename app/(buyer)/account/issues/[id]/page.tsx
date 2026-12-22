import { RoleGuard } from "@/components/auth/RoleGuard";
import { IssueThread } from "@/components/support/IssueThread";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RoleGuard roles={["BUYER"]}>
      <IssueThread id={id} />
    </RoleGuard>
  );
}
