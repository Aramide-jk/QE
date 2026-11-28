"use client";

import { BadgeCheck, Clock3, MapPin, Search, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BuyerPage } from "@/components/layout/buyer-page";
import { pharmacies } from "./catalog";

export function PharmacyDirectory() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"All" | "Open" | "Closed">("All");
  const [location, setLocation] = useState("All locations");
  const locations = [
    "All locations",
    ...new Set(pharmacies.map((item) => item.location)),
  ];
  const results = useMemo(
    () =>
      pharmacies.filter(
        (pharmacy) =>
          (status === "All" || pharmacy.status === status) &&
          (location === "All locations" || pharmacy.location === location) &&
          `${pharmacy.name} ${pharmacy.location} ${pharmacy.products.map((product) => product.name).join(" ")}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [location, query, status],
  );

  return (
    <BuyerPage
      eyebrow="Verified providers"
      title="Pharmacy & Wellness"
      description="Browse permitted everyday health and wellness essentials. Regulated medicine ordering is not available."
    >
      <section
        aria-label="Search and filter pharmacies"
        className="grid gap-3 lg:grid-cols-[1fr_auto_auto]"
      >
        <label className="relative">
          <span className="sr-only">Search pharmacies or products</span>
          <Search
            aria-hidden
            className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-text-muted"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pharmacies or products"
            className="min-h-12 w-full rounded-xl border border-border bg-surface pl-12 pr-4 text-sm outline-none focus:border-focus"
          />
        </label>
        <label>
          <span className="sr-only">Filter by location</span>
          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className="min-h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm outline-none focus:border-focus lg:w-48"
          >
            {locations.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <div
          className="flex gap-2 overflow-x-auto"
          aria-label="Filter by availability"
        >
          {(["All", "Open", "Closed"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={status === item}
              onClick={() => setStatus(item)}
              className={`min-h-12 rounded-xl border px-4 text-sm font-medium ${status === item ? "border-border-strong bg-surface-brand-soft text-action" : "border-border bg-surface text-text-muted"}`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {results.length ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((pharmacy) => (
            <Link
              key={pharmacy.id}
              href={`/services/pharmacy/${pharmacy.slug}`}
              className="group overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] transition hover:border-border-strong"
            >
              <div className="relative h-36 overflow-hidden bg-surface-subtle sm:h-40">
                <Image
                  src={pharmacy.image}
                  alt=""
                  fill
                  className="object-cover transition-transform group-hover:scale-[1.02]"
                  sizes="(min-width: 768px) 50vw, 100vw"
                />
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{pharmacy.name}</h2>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-success">
                      <BadgeCheck className="size-4" aria-hidden /> Verified
                      pharmacy
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${pharmacy.status === "Open" ? "bg-success-soft text-success" : "bg-surface-subtle text-text-muted"}`}
                  >
                    {pharmacy.status}
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-sm text-text-muted">
                  <p className="flex items-center gap-2">
                    <MapPin className="size-4" aria-hidden />{" "}
                    {pharmacy.location} · {pharmacy.distance}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock3 className="size-4" aria-hidden /> {pharmacy.hours}
                  </p>
                  <p className="flex items-center gap-2">
                    <Star className="size-4 fill-star text-star" aria-hidden />{" "}
                    {pharmacy.rating} customer rating
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
          <p className="font-medium">No pharmacies match these filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatus("All");
              setLocation("All locations");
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
