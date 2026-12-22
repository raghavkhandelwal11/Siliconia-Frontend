import { RoleGuard } from "@/components/auth/RoleGuard";
import { OrderDetail } from "@/components/orders/OrderDetail";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RoleGuard roles={["BUYER"]}>
      <OrderDetail id={id} />
    </RoleGuard>
  );
}
