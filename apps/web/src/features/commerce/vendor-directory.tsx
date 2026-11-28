"use client";

import { Search, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { BuyerPage } from "@/components/layout/buyer-page";
import { routes } from "@/lib/routes";
import { vendorApi, mapBackendVendorToFrontend } from "@/lib/api/vendor.api";
import { campusApi } from "@/lib/api/campus.api";
import {
  availableMenuPreview,
  foodCategories,
  productSearchText,
  vendorMatchesFoodCategory,
  vendors,
  type Vendor,
  type VendorKind,
} from "./catalog";

export function VendorDirectory({ kind }: { kind: VendorKind }) {
  const urlQuery = useSyncExternalStore(
    () => () => undefined,
    () => new URLSearchParams(window.location.search).get("query") ?? "",
    () => "",
  );
  const [queryOverride, setQueryOverride] = useState<string | null>(null);
  const query = queryOverride ?? urlQuery;
  const [status, setStatus] = useState("All");
  const [category, setCategory] = useState("all");
  const [liveVendors, setLiveVendors] = useState<Vendor[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function loadCampusVendors() {
      try {
        const campuses = await campusApi.listCampuses();
        const vendorLists = await Promise.all(
          campuses.map((campus) => vendorApi.listVendors(campus.id)),
        );
        if (!cancelled) {
          const mapped = vendorLists
            .flat()
            .map((vendor) => mapBackendVendorToFrontend(vendor, []));
          setLiveVendors(mapped);
        }
      } catch {
        // Fallback gracefully to static vendors
      }
    }
    loadCampusVendors();
    return () => {
      cancelled = true;
    };
  }, []);

  const mergedVendors = useMemo(() => {
    const list: Vendor[] = [...vendors];
    const existingKeys = new Set(vendors.map((v) => v.slug || v.id));
    for (const lv of liveVendors) {
      if (!existingKeys.has(lv.slug) && !existingKeys.has(lv.id)) {
        list.push(lv);
        existingKeys.add(lv.slug);
      }
    }
    return list;
  }, [liveVendors]);

  const food = kind === "food";
  const available = useMemo(
    () =>
      mergedVendors.filter(
        (vendor) =>
          vendor.kind === kind &&
          (status === "All" || vendor.status === status) &&
          (!food ||
            category === "all" ||
            vendorMatchesFoodCategory(vendor, category)) &&
          `${vendor.name} ${vendor.category} ${vendor.products.map(productSearchText).join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [category, food, kind, mergedVendors, query, status],
  );
  return (
    <BuyerPage
      eyebrow="Explore campus"
      title={food ? "Food & Drinks" : "Groceries & Shops"}
      description={
        food
          ? "From quick bites to proper meals, find what works for your day."
          : "Shop everyday essentials from trusted stores around campus."
      }
    >
      <div className="flex flex-col gap-3 lg:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search vendors or products</span>
          <Search
            aria-hidden
            className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-text-muted"
          />
          <input
            value={query}
            onChange={(event) => setQueryOverride(event.target.value)}
            placeholder="Search vendors or products"
            className="min-h-12 w-full rounded-xl border border-border bg-surface pl-12 pr-4 text-sm outline-none focus:border-focus"
          />
        </label>
        <div
          className="flex gap-2 overflow-x-auto"
          aria-label="Filter by status"
        >
          {["All", "Open", "Busy", "Closed"].map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={status === item}
              onClick={() => setStatus(item)}
              className={`min-h-12 rounded-xl border px-5 text-sm font-medium ${status === item ? "border-border-strong bg-surface-brand-soft text-action" : "border-border bg-surface text-text-muted"}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      {food && (
        <section className="mt-4" aria-label="Browse food categories">
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
              className={`min-h-10 shrink-0 rounded-xl border px-4 text-sm ${category === "all" ? "border-border-strong bg-surface-brand-soft text-action" : "border-border bg-surface text-text-muted"}`}
            >
              All food
            </button>
            {foodCategories.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={`min-h-10 shrink-0 rounded-xl border px-4 text-sm ${category === item.id ? "border-border-strong bg-surface-brand-soft text-action" : "border-border bg-surface text-text-muted"}`}
              >
                {item.label}
                {item.localRecommendation ? " · ABU picks" : ""}
              </button>
            ))}
          </div>
        </section>
      )}
      {available.length ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {available.map((vendor) => (
            <Link
              href={`${routes.store(vendor.slug)}?from=${kind}`}
              key={vendor.id}
              className="group overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] transition hover:border-border-strong"
            >
              <div className="relative h-44 overflow-hidden">
                <Image
                  src={vendor.image}
                  alt=""
                  fill
                  className="object-cover transition duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-surface px-3 py-1 text-sm font-medium">
                  <Star className="size-4 fill-star text-star" />
                  {vendor.rating}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{vendor.name}</h2>
                    <p className="mt-1 text-sm text-text-muted">
                      {vendor.category}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${vendor.status === "Open" ? "bg-success-soft text-success" : vendor.status === "Busy" ? "bg-warning-soft text-warning" : "bg-surface-subtle text-text-muted"}`}
                  >
                    {vendor.status}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm text-text-muted">
                  <span>{vendor.eta}</span>
                  <span>
                    {vendor.status === "Closed"
                      ? "Unavailable"
                      : `Delivery from ₦${vendor.deliveryMinor / 100}`}
                  </span>
                </div>
                {food && availableMenuPreview(vendor, category).length > 0 && (
                  <p className="mt-3 line-clamp-2 text-xs leading-5 text-text-muted">
                    {availableMenuPreview(vendor, category)
                      .slice(0, 3)
                      .map((product) => product.name)
                      .join(" · ")}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="font-medium">No vendors match these filters.</p>
          <button
            type="button"
            onClick={() => {
              setQueryOverride("");
              setStatus("All");
            }}
            className="mt-2 text-sm font-medium text-action"
          >
            Clear filters
          </button>
        </div>
      )}
    </BuyerPage>
  );
}
