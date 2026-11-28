import { Skeleton } from "@/components/ui/async-states";

export default function Loading() {
  return (
    <main className="min-h-dvh bg-canvas" aria-busy="true">
      <p className="sr-only" role="status">
        Loading your campus…
      </p>
      <div aria-hidden="true">
        <div className="h-17 border-b border-border bg-surface" />
        <div className="mx-auto max-w-345 space-y-8 px-4 py-4 sm:px-6 lg:px-8">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-16 w-full" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-24 w-full" />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-64 w-full" />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
