import React from "react";
import { Search, X, Filter } from "lucide-react";

interface FilterOption {
  label: string;
  value: string;
}

interface AdminFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  primaryFilter?: {
    label: string;
    value: string;
    options: FilterOption[];
    onChange: (value: string) => void;
  };
  secondaryFilter?: {
    label: string;
    value: string;
    options: FilterOption[];
    onChange: (value: string) => void;
  };
  totalCount?: number;
  filteredCount?: number;
  onReset?: () => void;
}

export function AdminFilterBar({
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search records...",
  primaryFilter,
  secondaryFilter,
  totalCount,
  filteredCount,
  onReset,
}: AdminFilterBarProps) {
  const hasActiveFilters =
    Boolean(searchQuery) ||
    (primaryFilter && primaryFilter.value !== "all") ||
    (secondaryFilter && secondaryFilter.value !== "all");

  return (
    <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-8 text-sm text-text placeholder:text-text-muted/70 focus:border-action focus:outline-none focus:ring-1 focus:ring-action"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-text-muted hover:text-text"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {primaryFilter && (
          <div className="flex items-center gap-1.5">
            <select
              value={primaryFilter.value}
              onChange={(e) => primaryFilter.onChange(e.target.value)}
              className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-text focus:border-action focus:outline-none"
            >
              {primaryFilter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {secondaryFilter && (
          <div className="flex items-center gap-1.5">
            <select
              value={secondaryFilter.value}
              onChange={(e) => secondaryFilter.onChange(e.target.value)}
              className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-text focus:border-action focus:outline-none"
            >
              {secondaryFilter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {hasActiveFilters && onReset && (
          <button
            onClick={onReset}
            className="flex h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-text-muted hover:bg-surface-subtle hover:text-text"
          >
            <X className="size-3" />
            Clear
          </button>
        )}
      </div>

      {totalCount !== undefined && (
        <div className="flex items-center text-xs text-text-muted">
          Showing{" "}
          <span className="mx-1 font-medium text-text">
            {filteredCount ?? totalCount}
          </span>{" "}
          of {totalCount} records
        </div>
      )}
    </div>
  );
}
