"use client";

import {
  CakeSlice,
  CupSoda,
  MapPin,
  Sandwich,
  Search,
  SlidersHorizontal,
  Star,
  Utensils,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { BuyerPage } from "@/components/layout/buyer-page";
import { routes } from "@/lib/routes";
import { vendorApi, mapBackendVendorToFrontend } from "@/lib/api/vendor.api";
import { campusApi } from "@/lib/api/campus.api";
import {
  availableMenuPreview,
  productSearchText,
  vendorMatchesFoodCategory,
  vendors,
  type Vendor,
  type VendorKind,
} from "./catalog";

type FoodCategoryTab = "all" | "meals" | "quick-bites" | "bakery-treats" | "drinks";

const foodCategoryTabs: Array<{
  id: Exclude<FoodCategoryTab, "all">;
  label: string;
  productCategoryIds: string[];
  icon: typeof Utensils;
}> = [
  { id: "meals", label: "Meals", productCategoryIds: ["meals"], icon: Utensils },
  {
    id: "quick-bites",
    label: "Quick Bites",
    productCategoryIds: ["quick-bites", "shawarma-wraps", "snacks-pastries"],
    icon: Sandwich,
  },
  {
    id: "bakery-treats",
    label: "Bakery",
    productCategoryIds: ["bread-bakery", "ice-cream-desserts"],
    icon: CakeSlice,
  },
  { id: "drinks", label: "Drinks", productCategoryIds: ["drinks"], icon: CupSoda },
];

export function VendorDirectory({ kind }: { kind: VendorKind }) {
  const urlQuery = useSyncExternalStore(
    () => () => undefined,
    () => new URLSearchParams(window.location.search).get("query") ?? "",
    () => "",
  );
  const [queryOverride, setQueryOverride] = useState<string | null>(null);
  const query = queryOverride ?? urlQuery;
  const [status, setStatus] = useState("All");
  const [category, setCategory] = useState<FoodCategoryTab>("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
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
          const mapped = await Promise.all(
            vendorLists.flat().map(async (vendor) =>
              mapBackendVendorToFrontend(
                vendor,
                await vendorApi.getVendorCatalog(vendor.id).catch(() => []),
              ),
            ),
          );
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
  const selectedFoodCategory = foodCategoryTabs.find(
    (tab) => tab.id === category,
  );
  const available = useMemo(
    () =>
      mergedVendors.filter(
        (vendor) =>
          vendor.kind === kind &&
          (status === "All" || vendor.status === status) &&
          (!food ||
            category === "all" ||
            selectedFoodCategory?.productCategoryIds.some((categoryId) =>
                vendorMatchesFoodCategory(vendor, categoryId),
              )) &&
          `${vendor.name} ${vendor.category} ${vendor.products.map(productSearchText).join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [food, kind, mergedVendors, query, selectedFoodCategory, status],
  );
  return (
    <BuyerPage
      eyebrow={food ? undefined : "Explore campus"}
      title={food ? "Good food, right around you." : "Groceries & Shops"}
      titleClassName={food ? "text-3xl sm:text-4xl" : undefined}
      description={
        food
          ? (
              <span className="inline-flex items-center gap-2 text-base text-[#697a70] sm:text-lg">
                <MapPin className="size-5 text-[#00843d]" aria-hidden="true" />
                Discover food around your campus
              </span>
            )
          : "Shop everyday essentials from trusted stores around campus."
      }
    >
      <div className={food ? "relative" : "flex flex-col gap-3 lg:flex-row"}>
        <label className="relative flex-1">
          <span className="sr-only">
            {food ? "What would you like to eat?" : "Search vendors or products"}
          </span>
          <Search
            aria-hidden
            className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-text-muted"
          />
          <input
            value={query}
            onChange={(event) => setQueryOverride(event.target.value)}
            placeholder={
              food ? "What would you like to eat?" : "Search vendors or products"
            }
            className={`w-full border border-border bg-surface pl-12 text-sm outline-none focus:border-focus ${food ? "min-h-16 rounded-2xl pr-16 text-base sm:text-lg" : "min-h-12 rounded-xl pr-4"}`}
          />
        </label>
        {food ? (
          <>
            <button
              type="button"
              aria-label="Filter by status"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
              className="absolute right-3 top-3 grid size-10 place-items-center rounded-xl text-[#0b6640] hover:bg-surface-brand-soft"
            >
              <SlidersHorizontal className="size-6" aria-hidden="true" />
            </button>
            {filtersOpen && (
              <div className="mt-2 flex gap-2 overflow-x-auto" aria-label="Filter by status">
                {["All", "Open", "Busy", "Closed"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={status === item}
                    onClick={() => setStatus(item)}
                    className={`min-h-10 rounded-xl border px-4 text-sm font-medium ${status === item ? "border-border-strong bg-surface-brand-soft text-action" : "border-border bg-surface text-text-muted"}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex gap-2 overflow-x-auto" aria-label="Filter by status">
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
        )}
      </div>
      {food && (
        <section className="mt-8" aria-label="Browse food categories">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Browse by category
            </h2>
            {category !== "all" && (
              <button
                type="button"
                onClick={() => setCategory("all")}
                className="text-sm font-medium text-action hover:underline"
              >
                View all
              </button>
            )}
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
            {foodCategoryTabs.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={category === item.id}
                  onClick={() => setCategory(item.id)}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border px-1 text-center text-xs leading-tight font-medium transition-colors sm:min-h-24 sm:gap-1.5 sm:px-3 sm:text-base ${category === item.id ? "border-[#0b7b4e] bg-[#effaf1] text-[#075337]" : "border-border bg-surface text-[#405447] hover:border-border-strong"}`}
                >
                  <Icon className="size-5 text-[#176d47] sm:size-7" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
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
                {food &&
                  availableMenuPreview(vendor).filter(
                    (product) =>
                      !selectedFoodCategory ||
                      selectedFoodCategory.productCategoryIds.includes(
                        product.categoryId ?? "",
                      ),
                  ).length > 0 && (
                  <p className="mt-3 line-clamp-2 text-xs leading-5 text-text-muted">
                    {availableMenuPreview(vendor)
                      .filter(
                        (product) =>
                          !selectedFoodCategory ||
                          selectedFoodCategory.productCategoryIds.includes(
                            product.categoryId ?? "",
                          ),
                      )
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
              setCategory("all");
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
