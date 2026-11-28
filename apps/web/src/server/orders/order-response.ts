export interface PersistedOrder {
  readonly id: string;
  readonly order_number: string;
  readonly buyer_id: string;
  readonly vendor_id: string;
  readonly service_type: string;
  readonly checkout_mode: "EXPRESS" | "MANUAL";
  readonly status: string;
  readonly fulfillment_mode: "DELIVERY" | "PICKUP";
  readonly pickup_address_text: string;
  readonly dropoff_address_text: string;
  readonly subtotal_kobo: number | string;
  readonly delivery_fee_kobo: number | string;
  readonly service_fee_kobo: number | string;
  readonly packaging_fee_kobo: number | string;
  readonly tip_kobo: number | string;
  readonly total_kobo: number | string;
  readonly currency: string;
  readonly rejection_reason?: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

export interface PersistedOrderLine {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unit_price_kobo: number | string;
  readonly total_price_kobo: number | string;
  readonly options_snapshot: unknown;
}

export interface PersistedVendorSummary {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
}

function asNumber(value: number | string): number {
  return typeof value === "number" ? value : Number(value);
}

/** Maps the persisted snake_case model to the browser's established API shape. */
export function toOrderResponse(
  order: PersistedOrder,
  lines: readonly PersistedOrderLine[] = [],
  vendor?: PersistedVendorSummary | null,
) {
  return {
    id: order.id,
    orderNumber: order.order_number,
    buyerId: order.buyer_id,
    vendorId: order.vendor_id,
    serviceType: order.service_type,
    checkoutMode: order.checkout_mode,
    status: order.status,
    fulfillmentMode: order.fulfillment_mode,
    pickupAddressText: order.pickup_address_text,
    dropoffAddressText: order.dropoff_address_text,
    subtotalKobo: asNumber(order.subtotal_kobo),
    deliveryFeeKobo: asNumber(order.delivery_fee_kobo),
    serviceFeeKobo: asNumber(order.service_fee_kobo),
    packagingFeeKobo: asNumber(order.packaging_fee_kobo),
    tipKobo: asNumber(order.tip_kobo),
    totalKobo: asNumber(order.total_kobo),
    currency: order.currency,
    cancelReason: order.rejection_reason ?? undefined,
    createdAt: order.created_at,
    updatedAt: order.updated_at,
    lineSnapshots: lines.map((line) => ({
      id: line.id,
      name: line.name,
      quantity: line.quantity,
      unitPriceKobo: asNumber(line.unit_price_kobo),
      totalPriceKobo: asNumber(line.total_price_kobo),
      optionsSnapshot: Array.isArray(line.options_snapshot)
        ? line.options_snapshot
        : [],
    })),
    vendor: vendor
      ? { id: vendor.id, name: vendor.name, slug: vendor.slug }
      : undefined,
  };
}
