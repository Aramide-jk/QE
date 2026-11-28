"use client";

import { Minus, Plus, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { BuyerPage } from "@/components/layout/buyer-page";
import { Button, ButtonLink } from "@/components/ui/button";
import { useBuyerDemo } from "@/features/buyer-state/buyer-demo-provider";
import { formatNaira } from "@/lib/buyer/format";
import { routes } from "@/lib/routes";
import { findVendor } from "./catalog";

export function CartScreen() {
  const { state, cartSubtotalMinor, setCartQuantity } = useBuyerDemo();
  const isPharmacy = state.cart[0]?.service === "pharmacy";
  const hasRegulatedItems = state.cart.some((item) => item.regulated === true);
  const vendor = state.cart[0] ? findVendor(state.cart[0].vendorId) : undefined;
  const delivery = vendor?.deliveryMinor ?? 0;
  return (
    <BuyerPage
      eyebrow="Your order"
      title="Cart"
      description="Review quantities and options before checkout."
      backHref={
        isPharmacy && state.cart[0]
          ? routes.pharmacyStore(state.cart[0].vendorId)
          : vendor
            ? routes.store(vendor.slug)
            : routes.home
      }
      backLabel={
        isPharmacy
          ? (state.cart[0]?.vendorName ?? "Pharmacy")
          : (vendor?.name ?? "Home")
      }
    >
      {!state.cart.length ? (
        <div className="mx-auto max-w-md rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
          <ShoppingBag className="mx-auto size-8 text-text-muted" />
          <h2 className="mt-3 font-semibold">Your cart is empty</h2>
          <p className="mt-1 text-sm text-text-muted">
            Explore nearby food, grocery and pharmacy stores to add something.
          </p>
          <ButtonLink href={routes.food} className="mt-5">
            Browse Food & Drinks
          </ButtonLink>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section aria-label="Cart items" className="space-y-3">
            <div className="rounded-xl border border-border bg-surface-brand-soft px-4 py-3 text-sm text-text-muted">
              <strong className="font-medium text-text">
                {state.cart[0].vendorName}
              </strong>{" "}
              · QuickErrand currently supports one vendor per cart.
            </div>
            {state.cart.map((item) => (
              <article
                key={item.id}
                className="flex gap-4 rounded-2xl border border-border bg-surface p-4"
              >
                <div className="relative size-24 shrink-0 overflow-hidden rounded-xl">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3">
                    <div>
                      <h2 className="font-medium">{item.name}</h2>
                      {item.options.length > 0 && (
                        <p className="mt-1 text-sm text-text-muted">
                          {item.options.join(", ")}
                        </p>
                      )}
                    </div>
                    <span className="text-sm font-semibold">
                      {formatNaira(item.unitPriceMinor * item.quantity)}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      aria-label={`Remove one ${item.name}`}
                      onClick={() =>
                        setCartQuantity(item.id, item.quantity - 1)
                      }
                      className="rounded-lg border border-border p-2"
                    >
                      <Minus className="size-4" />
                    </button>
                    <span className="min-w-6 text-center text-sm">
                      {item.quantity}
                    </span>
                    <button
                      aria-label={`Add one ${item.name}`}
                      onClick={() =>
                        setCartQuantity(item.id, item.quantity + 1)
                      }
                      className="rounded-lg border border-border p-2"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
          <aside className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-text-muted">Subtotal</dt>
                <dd>{formatNaira(cartSubtotalMinor)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Estimated delivery</dt>
                <dd>{formatNaira(delivery)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 font-semibold">
                <dt>Estimated total</dt>
                <dd>{formatNaira(cartSubtotalMinor + delivery)}</dd>
              </div>
            </dl>
            {hasRegulatedItems ? (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-warning/25 bg-warning-soft p-3 text-xs leading-5 text-text-muted"
              >
                Regulated medicines cannot be ordered yet. Prescription and
                pharmacist verification are pending compliance approval.
              </div>
            ) : (
              <p className="mt-4 text-xs leading-5 text-text-muted">
                Final availability and fees are confirmed before payment
                authorization.
              </p>
            )}
            {hasRegulatedItems ? (
              <Button className="mt-5 w-full" disabled>
                Checkout unavailable
              </Button>
            ) : (
              <ButtonLink href={routes.checkout} className="mt-5 w-full">
                Continue to checkout
              </ButtonLink>
            )}
          </aside>
        </div>
      )}
    </BuyerPage>
  );
}
