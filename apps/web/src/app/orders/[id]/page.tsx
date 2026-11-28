import { OrderDetailScreen } from "@/features/account/order-detail-screen";

// Order ids are client-created demo state, so this route must resolve at request time.
export const instant = false;

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetailScreen id={id} />;
}
